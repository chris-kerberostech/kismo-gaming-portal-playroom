# Durable Chat App

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cloudflare/templates/tree/main/durable-chat-template)

![Template Preview](https://imagedelivery.net/wSMYJvS3Xw-n339CbDyDIA/da00d330-9a3b-40a2-e6df-b08813fb7200/public)

<!-- dash-content-start -->

With this template, you can deploy your own chat app to converse with other users in real-time. Going to the [demo website](https://durable-chat-template.templates.workers.dev) puts you into a unique chat room based on the ID in the url. Share that ID with others to chat with them! This is powered by [Durable Objects](https://developers.cloudflare.com/durable-objects/) and [PartyKit](https://www.partykit.io/).

## How It Works

Users are assigned their own chat room when they first visit the page, and can talk to others by sharing their room URL. When someone joins the chat room, a WebSocket connection is opened with a [Durable Object](https://developers.cloudflare.com/durable-objects/) that stores and synchronizes the chat history.

The Durable Object instance that manages the chat room runs in one location, and handles all incoming WebSocket connections. Chat messages are stored and retrieved using the [Durable Object SQL Storage API](https://developers.cloudflare.com/durable-objects/api/sql-storage/). When a new user joins the room, the existing chat history is retrieved from the Durable Object for that room. When a user sends a chat message, the message is stored in the Durable Object for that room and broadcast to all other users in that room via WebSocket connection. This template uses the [PartyKit Server API](https://docs.partykit.io/reference/partyserver-api/) to simplify the connection management logic, but could also be implemented using Durable Objects on their own.

<!-- dash-content-end -->

## Getting Started

Outside of this repo, you can start a new project with this template using [C3](https://developers.cloudflare.com/pages/get-started/c3/) (the `create-cloudflare` CLI):

```
npm create cloudflare@latest -- --template=cloudflare/templates/durable-chat-template
```

A live public deployment of this template is available at [https://durable-chat-template.templates.workers.dev](https://durable-chat-template.templates.workers.dev)

## Setup Steps

1. Install the project dependencies with a package manager of your choice:
   ```bash
   npm install
   ```
2. Deploy the project!
   ```bash
   npx wrangler deploy
   ```
3. Monitor your worker
   ```bash
   npx wrangler tail
   ```

## Games

The games portal selects a game with the `gamename` query parameter in the iframe
URL: `score4` or `nineTails` (not case-sensitive). A missing `gamename` loads
`score4`, and an unrecognised one shows an "Unknown game" message.

The client is organised as follows:

- `src/client/index.tsx`: verifies access and picks the game page.
- `src/client/portal/`: shared by all games (header, chat, presence and the
  realtime room).
- `src/client/pages/`: one page per game, listed in `registry.ts`.

To add a game:

1. Create `src/client/pages/<Game>Page.tsx` that renders `GameArena` with a
   single-player room and a two-player room (see `Score4Page.tsx`). Send moves
   with `publish` and receive them with `onGameMessage`.
2. Add its lowercase `gamename` to `registry.ts`.
3. Add its move message types to `src/shared.ts` and handle them in
   `src/server/index.ts`. The server relays only the message types it knows.

## 9 Tails

9 Tails is the "no points" game: the first player to empty their hand wins, and
each win is worth 1 gaming score point. It was brought over from the standalone
`nine-tails-game` project.

- `src/ninetails/`: rules engine, shared by browser and server.
- `src/client/games/ninetails/`: card table, shown inside a shadow root so its
  styles (`public/ninetails/table.css`) stay separate from the portal's.
- `src/server/ninetails-host.ts` and `src/server/ninetails-solo-host.ts`: the
  server runs matches and holds the deck. Players see only their own hands;
  spectators see no hands.

Run the server tests with `node --test src/server/*.test.mjs`.

## Game statistics

Score4 and Nine Tails track solo and duel matches in SQL. Writes are queued for
retry and remain separate from the existing DynamoDB score updates. Matches
already in progress before tracking was enabled are not backfilled.

## Player connection status

In two-player and spectator modes, the playroom shows whether each player has an
active realtime connection. A player remains connected while any of their
playroom tabs is connected; a network interruption can delay detection.
