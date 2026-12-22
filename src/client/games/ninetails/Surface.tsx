import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ASSET_BASE } from "./assets";
import { gameAudio } from "./audio";

// Chrome ignores @font-face inside a shadow root, so the fonts load on the document.
const FONTS_URL =
	"https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap";

// Stand-ins for the stylesheet's :root and body rules, which do not reach a shadow root.
const HOST_STYLES = `
:host{display:block;min-width:0;color-scheme:dark;font-family:'DM Sans',system-ui,sans-serif;font-size:16px;font-weight:400;line-height:normal;text-align:left;color:#f8edf7;--pink:#ff3d9d;--muted:#a390af}
.app{max-width:none;min-height:0;margin:0;padding:0}
.game-surface{width:100%;max-width:800px;margin:0 auto}
.win-overlay .close{display:grid;place-items:center;padding:0;line-height:1;color:#fff;border:1.5px solid #fff}
`;

/** Keeps the 9 Tails stylesheet and the portal's styles from affecting each other. */
export function NineTailsSurface({
	soundOn,
	children,
}: {
	soundOn: boolean;
	children: ReactNode;
}) {
	const host = useRef<HTMLDivElement>(null);
	const [root, setRoot] = useState<ShadowRoot | null>(null);
	const [styled, setStyled] = useState(false);

	useEffect(() => {
		if (!host.current) return;
		setRoot(host.current.shadowRoot ?? host.current.attachShadow({ mode: "open" }));
		if (!document.head.querySelector(`link[href="${FONTS_URL}"]`)) {
			const fonts = document.createElement("link");
			fonts.rel = "stylesheet";
			fonts.href = FONTS_URL;
			document.head.appendChild(fonts);
		}
	}, []);

	useEffect(() => {
		gameAudio.setEnabled(soundOn);
	}, [soundOn]);

	return (
		<div ref={host} className="ninetails-surface">
			{root &&
				createPortal(
					<>
						<link
							rel="stylesheet"
							href={`${ASSET_BASE}/table.css`}
							onLoad={() => setStyled(true)}
							onError={() => setStyled(true)}
						/>
						<style>{HOST_STYLES}</style>
						<div className="app has-game" style={{ visibility: styled ? "visible" : "hidden" }}>
							<section className="game-surface">{children}</section>
						</div>
					</>,
					root,
				)}
		</div>
	);
}
