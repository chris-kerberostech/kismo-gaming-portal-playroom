import React from "react";
import { ChatPanel } from "./ChatPanel";
import type { PortalRoom } from "./usePortalRoom";

export function PortalStage({
	portalRoom,
	isChatOpen,
	gameLabel,
	children,
}: {
	portalRoom: PortalRoom;
	isChatOpen: boolean;
	gameLabel: string;
	children: React.ReactNode;
}) {
	return (
		<main className={`portal-main ${isChatOpen ? "chat-open" : "chat-closed"}`}>
			{isChatOpen ? (
				<ChatPanel
					room={portalRoom.room}
					messages={portalRoom.messages}
					onSend={portalRoom.sendChatMessage}
					name={portalRoom.name}
				/>
			) : null}
			<section className="portal-game-panel" aria-label={gameLabel}>
				{children}
			</section>
		</main>
	);
}
