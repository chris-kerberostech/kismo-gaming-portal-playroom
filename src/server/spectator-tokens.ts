export function normalizeUserIdForDataConnect(value: string): string {
	return value.trim().replace(/-/g, "").toLowerCase();
}

export function findSpectatorToken(
	value: unknown,
	userId: string,
	token: string,
): string | null {
	if (!Array.isArray(value) || !normalizeUserIdForDataConnect(userId) || !token) {
		return null;
	}

	for (const entry of value) {
		if (
			entry !== null &&
			typeof entry === "object" &&
			"spectatorId" in entry &&
			"token" in entry &&
			typeof entry.spectatorId === "string" &&
			typeof entry.token === "string" &&
			entry.token === token &&
			normalizeUserIdForDataConnect(entry.spectatorId) === normalizeUserIdForDataConnect(userId)
		) {
			return entry.token;
		}
	}
	return null;
}
