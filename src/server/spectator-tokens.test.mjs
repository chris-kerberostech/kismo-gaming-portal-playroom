import { strict as assert } from "node:assert";
import { test } from "node:test";
import { findSpectatorToken } from "./spectator-tokens.ts";

const tokens = [
	{ spectatorId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", token: "token-a" },
	{ spectatorId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", token: "token-b" },
];

test("matches the token belonging to the spectator, including compact IDs", () => {
	assert.equal(findSpectatorToken(tokens, "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "token-a"), "token-a");
	assert.equal(findSpectatorToken(tokens, "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "token-b"), "token-b");
});

test("rejects another spectator's token and legacy or invalid values", () => {
	assert.equal(findSpectatorToken(tokens, tokens[0].spectatorId, "token-b"), null);
	assert.equal(findSpectatorToken(tokens, "missing", "token-a"), null);
	assert.equal(findSpectatorToken("old-shared-token", tokens[0].spectatorId, "old-shared-token"), null);
	assert.equal(findSpectatorToken([{ spectatorId: tokens[0].spectatorId }], tokens[0].spectatorId, "token-a"), null);
	assert.equal(findSpectatorToken(tokens, "", "token-a"), null);
});
