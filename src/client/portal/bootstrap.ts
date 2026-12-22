import { PlayroomTokenRole } from "../../shared";

function readBootstrapOptions() {
	const url = new URL(window.location.href);
	return {
		room: url.searchParams.get("room") || "lobby",
		chatOpen: url.searchParams.get("chat") === "1",
		token: url.searchParams.get("token") || "",
		spectatorId: url.searchParams.get("spectatorId") || "",
		gamename: url.searchParams.get("gamename") || "",
	};
}

export const bootstrapOptions = readBootstrapOptions();

export type BootstrapIdentity = {
	role: PlayroomTokenRole;
	userId: string;
	playroomSessionId: string;
};

function decodeBase64UrlJsonSegment(input: string): Record<string, unknown> | null {
	const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
	const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
	try {
		const decoded = atob(padded);
		return JSON.parse(decoded) as Record<string, unknown>;
	} catch {
		return null;
	}
}

function parseClaimString(
	claims: Record<string, unknown>,
	key: string,
): string | null {
	const raw = claims[key];
	if (typeof raw !== "string") return null;
	const trimmed = raw.trim();
	if (!trimmed) return null;

	const lowerKey = key.toLowerCase();
	const lowerTrimmed = trimmed.toLowerCase();
	if (!lowerTrimmed.startsWith(lowerKey)) return trimmed;

	const suffix = trimmed.slice(key.length);
	if (suffix.startsWith("=") || suffix.startsWith(":")) {
		const value = suffix.slice(1).trim();
		return value || null;
	}

	return trimmed;
}

function parseBootstrapIdentity(token: string): BootstrapIdentity | null {
	const parts = token.split(".");
	if (parts.length !== 3) return null;

	const payload = decodeBase64UrlJsonSegment(parts[1]);
	if (!payload) return null;

	const claims =
		payload.claims && typeof payload.claims === "object" && !Array.isArray(payload.claims)
			? (payload.claims as Record<string, unknown>)
			: null;
	if (!claims) return null;

	const roleValue = parseClaimString(claims, "role");
	const userId = parseClaimString(claims, "userid");
	const playroomSessionId = parseClaimString(claims, "playroomSessionId");

	if (
		(roleValue !== PlayroomTokenRole.CREATOR &&
			roleValue !== PlayroomTokenRole.INVITED &&
			roleValue !== PlayroomTokenRole.SPECTATOR) ||
		!userId ||
		!playroomSessionId
	) {
		return null;
	}

	return {
		role: roleValue,
		userId,
		playroomSessionId,
	};
}

export const bootstrapIdentity = parseBootstrapIdentity(bootstrapOptions.token);

export async function verifyBootstrapAccess(
	token: string,
	spectatorId: string,
): Promise<{
	ok: boolean;
	reason?: string;
	debug?: unknown;
}> {
	if (!token) {
		return {
			ok: false,
			reason: "missing_token",
		};
	}

	const verifyUrl = new URL("/api/playroom/verify", window.location.origin);
	verifyUrl.searchParams.set("spectatorId", spectatorId);

	const response = await fetch(verifyUrl.toString(), {
		method: "GET",
		headers: {
			Authorization: `Bearer ${token}`,
			"Cache-Control": "no-store",
		},
	});

	if (!response.ok) {
		try {
			const payload = (await response.json()) as {
				reason?: string;
				debug?: unknown;
			};
			return {
				ok: false,
				reason: payload.reason || "verification_failed",
				debug: payload.debug,
			};
		} catch {
			return {
				ok: false,
				reason: "verification_failed",
			};
		}
	}

	const payload = (await response.json()) as {
		ok?: boolean;
		reason?: string;
		debug?: unknown;
	};
	return {
		ok: payload.ok === true,
		reason: payload.reason,
		debug: payload.debug,
	};
}
