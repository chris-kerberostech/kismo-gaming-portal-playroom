import { usePartySocket } from "partysocket/react";
import { useCallback, useEffect, useState } from "react";
import { nanoid } from "nanoid";
import type { ChatMessage, Message } from "../../shared";
import { useUserContext } from "../contexts/UserContext";
import { bootstrapOptions, type BootstrapIdentity } from "./bootstrap";

export type RealtimeConnectionStatus =
	| "connecting"
	| "connected"
	| "reconnecting"
	| "disconnected";

export type PlayerPresence = {
	playerOneName: string;
	playerTwoName: string;
	playerOneConnected: boolean;
	playerTwoConnected: boolean;
};

export type PortalRoomOptions = {
	identity: BootstrapIdentity | null;
	onConnectionStatusChange: (status: RealtimeConnectionStatus) => void;
	onTwoPlayerDetected?: () => void;
	onPlayerPresenceChange?: (presence: PlayerPresence | null) => void;
	/** Receives every message that is not chat or room membership, such as game moves. */
	onGameMessage?: (message: Message) => void;
	/** Runs on every (re)connect, after the current user has been registered. */
	onRoomOpen?: (send: (message: Message) => void) => void;
};

/** Game-agnostic realtime room. Must be used inside a UserContextProvider. */
export function usePortalRoom({
	identity,
	onConnectionStatusChange,
	onTwoPlayerDetected,
	onPlayerPresenceChange,
	onGameMessage,
	onRoomOpen,
}: PortalRoomOptions) {
	const room = bootstrapOptions.room;
	const [name, setName] = useState("Player");
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [hasConnected, setHasConnected] = useState(false);
	const {
		setSession,
		setUsers,
		registerAuthenticatedUser,
		getUserProfileById,
		fetchUserProfileById,
	} = useUserContext();

	const socket = usePartySocket({
		party: "chat",
		room,
		query: bootstrapOptions.token
			? {
				token: bootstrapOptions.token,
				spectatorId: bootstrapOptions.spectatorId,
			}
			: undefined,
		onOpen: () => {
			setHasConnected(true);
			onConnectionStatusChange("connected");
			if (!identity) return;
			registerAuthenticatedUser({
				role: identity.role,
				userId: identity.userId,
				playroomSessionId: identity.playroomSessionId,
			});

			socket.send(
				JSON.stringify({
					type: "playroom-users-register",
					role: identity.role,
					userId: identity.userId,
					playroomSessionId: identity.playroomSessionId,
				} satisfies Message),
			);
			onRoomOpen?.((message) => socket.send(JSON.stringify(message)));

			const cachedProfile = getUserProfileById(identity.userId);
			if (cachedProfile?.name) {
				setName(cachedProfile.name);
				return;
			}

			fetchUserProfileById(room, identity.userId)
				.then((profile) => {
					if (!profile?.name) return;
					setName(profile.name);
				})
				.catch(() => {
					// Keep fallback name if profile fetch fails.
				});
		},
		onMessage: (evt) => {
			const message = JSON.parse(evt.data as string) as Message;

			if (message.type === "playroom-users-sync") {
				if (identity && message.session.playroomSessionId !== identity.playroomSessionId) return;
				setSession(message.session);
				setUsers(message.users);
				if (message.presence) {
					onPlayerPresenceChange?.({
						playerOneName: message.users.find(
							(user) => user.userId === message.session.playerOneUserId,
						)?.name || "Player 1",
						playerTwoName: message.users.find(
							(user) => user.userId === message.session.playerTwoUserId,
						)?.name || "Player 2",
						...message.presence,
					});
				}
				if (message.session.playerOneUserId && message.session.playerTwoUserId) {
					onTwoPlayerDetected?.();
				}
				if (identity) {
					const me = message.users.find((entry) =>
						entry.userId === identity.userId.trim().replace(/-/g, "").toLowerCase(),
					);
					if (me?.name) {
						setName(me.name);
					}
				}
				return;
			}

			if (message.type === "add" || message.type === "update") {
				setMessages((current) => {
					const foundIndex = current.findIndex((m) => m.id === message.id);
					const nextMessage: ChatMessage = {
						id: message.id,
						content: message.content,
						user: message.user,
						role: message.role,
					};

					if (foundIndex === -1) {
						return [...current, nextMessage];
					}

					return current
						.slice(0, foundIndex)
						.concat(nextMessage)
						.concat(current.slice(foundIndex + 1));
				});
				return;
			}

			if (message.type === "all") {
				setMessages(message.messages);
				return;
			}

			onGameMessage?.(message);
		},
		onClose: () => {
			onPlayerPresenceChange?.(null);
			onConnectionStatusChange(hasConnected ? "reconnecting" : "disconnected");
		},
		onError: () => {
			onPlayerPresenceChange?.(null);
			onConnectionStatusChange(hasConnected ? "reconnecting" : "disconnected");
		},
	});

	useEffect(() => {
		if (!socket || socket.readyState === WebSocket.OPEN) return;
		onConnectionStatusChange(hasConnected ? "reconnecting" : "connecting");
	}, [hasConnected, onConnectionStatusChange, socket]);

	const sendChatMessage = useCallback(
		(content: string) => {
			const chatMessage: ChatMessage = {
				id: nanoid(8),
				content,
				user: name,
				role: "user",
			};
			setMessages((current) => [...current, chatMessage]);
			socket.send(
				JSON.stringify({
					type: "add",
					...chatMessage,
				} satisfies Message),
			);
		},
		[name, socket],
	);

	/** Re-registers the current user, then sends the message. Dropped while offline. */
	const publish = useCallback(
		(message: Message) => {
			if (!identity) return;
			if (socket.readyState !== WebSocket.OPEN) return;

			socket.send(
				JSON.stringify({
					type: "playroom-users-register",
					role: identity.role,
					userId: identity.userId,
					playroomSessionId: identity.playroomSessionId,
				} satisfies Message),
			);
			socket.send(JSON.stringify(message));
		},
		[identity, socket],
	);

	return { room, name, messages, sendChatMessage, publish };
}

export type PortalRoom = ReturnType<typeof usePortalRoom>;
