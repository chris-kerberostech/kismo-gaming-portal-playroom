import React, { useEffect, useMemo, useRef } from "react";
import { Button, TextInput } from "@mantine/core";
import type { ChatMessage } from "../../shared";

export function ChatPanel({
	room,
	messages,
	onSend,
	name,
}: {
	room: string;
	messages: ChatMessage[];
	onSend: (content: string) => void;
	name: string;
}) {
	const title = useMemo(() => `Room ${room}`, [room]);
	const messagesContainerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const container = messagesContainerRef.current;
		if (!container) return;
		container.scrollTop = container.scrollHeight;
	}, [messages]);

	return (
		<section className="portal-chat-panel" aria-label="Game chat panel">
			<div className="portal-chat-header">
				<h2>Game Chat</h2>
				<p>{title}</p>
			</div>
			<div ref={messagesContainerRef} className="portal-chat-messages">
				{messages.map((message) => (
					<div key={message.id} className="portal-chat-message">
						<div className="portal-chat-user">{message.user}</div>
						<div className="portal-chat-content">{message.content}</div>
					</div>
				))}
			</div>
			<form
				className="portal-chat-form"
				onSubmit={(e) => {
					e.preventDefault();
					const content = e.currentTarget.elements.namedItem(
						"content",
					) as HTMLInputElement;
					const trimmed = content.value.trim();
					if (!trimmed) return;

					onSend(trimmed);

					content.value = "";
				}}
			>
				<TextInput
					name="content"
					placeholder={`Hello ${name}! Type a message...`}
					autoComplete="off"
					styles={{
						root: { width: "100%" },
						input: {
							height: "3rem",
							lineHeight: "3rem",
							borderRadius: "10px",
							border: "1px solid rgba(123, 167, 255, 0.5)",
							background: "rgba(5, 10, 24, 0.7)",
							color: "var(--text-primary)",
							fontSize: "1.04rem",
						},
					}}
				/>
				<Button
					type="submit"
					radius="md"
					variant="gradient"
					gradient={{ from: "teal.4", to: "cyan.4", deg: 130 }}
					styles={{
						root: {
							height: "3rem",
							minWidth: "3.2rem",
							paddingLeft: "0.95rem",
							paddingRight: "0.95rem",
							color: "#0a1327",
							fontSize: "0.9rem",
							fontWeight: 800,
							letterSpacing: "0.03em",
							textTransform: "none",
						},
						label: {
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							lineHeight: "1",
						},
					}}
				>
					Send
				</Button>
			</form>
		</section>
	);
}
