import { createRoot } from "react-dom/client";
import React, { useEffect, useState } from "react";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
// Mantine styles must be imported before the game pages so game CSS can override them.
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "../i18n/i18n";

import { debugWarn } from "./debugLog";
import { resolveGamePage } from "./pages/registry";
import {
	bootstrapIdentity,
	bootstrapOptions,
	verifyBootstrapAccess,
} from "./portal/bootstrap";

type AccessGateState =
	| { status: "loading" }
	| { status: "ready" }
	| { status: "denied"; reason: string };

function PortalAppBootstrap() {
	const [accessState, setAccessState] = useState<AccessGateState>({
		status: "loading",
	});

	useEffect(() => {
		let cancelled = false;

		verifyBootstrapAccess(bootstrapOptions.token, bootstrapOptions.spectatorId)
			.then((result) => {
				if (cancelled) return;
				if (
					!result.ok &&
					(window.location.hostname === "localhost" ||
						window.location.hostname === "127.0.0.1")
				) {
					debugWarn("[playroom verify debug]", {
						reason: result.reason,
						debug: result.debug,
						url: window.location.href,
					});
				}
				if (!result.ok) {
					setAccessState({
						status: "denied",
						reason: result.reason || "verification_failed",
					});
					return;
				}
				setAccessState({ status: "ready" });
			})
			.catch(() => {
				if (cancelled) return;
				setAccessState({
					status: "denied",
					reason: "verification_failed",
				});
			});

		return () => {
			cancelled = true;
		};
	}, []);

	if (accessState.status === "loading") {
		return (
			<section className="portal-loading" aria-live="polite" aria-busy="true">
				<div className="portal-loading-card">
					<h2>Loading playroom...</h2>
					<p>Verifying your access token.</p>
				</div>
			</section>
		);
	}

	if (accessState.status === "denied") {
		return (
			<section className="portal-loading" aria-live="assertive">
				<div className="portal-loading-card portal-loading-error">
					<h2>Access denied</h2>
					<p>Token verification failed ({accessState.reason}).</p>
				</div>
			</section>
		);
	}

	const GamePage = resolveGamePage(bootstrapOptions.gamename);

	if (!GamePage) {
		return (
			<section className="portal-loading" aria-live="assertive">
				<div className="portal-loading-card portal-loading-error">
					<h2>Unknown game</h2>
					<p>No game is available for "{bootstrapOptions.gamename}".</p>
				</div>
			</section>
		);
	}

	return <GamePage identity={bootstrapIdentity} />;
}

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
createRoot(document.getElementById("root")!).render(
	<MantineProvider>
		<Notifications />
		<PortalAppBootstrap />
	</MantineProvider>,
);
