import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";
import Module from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const filename = resolve(root, "score4-render-test.cjs");
const bundle = buildSync({
	stdin: {
		resolveDir: root,
		loader: "jsx",
		contents: `
			import React from "react";
			import { renderToString } from "react-dom/server";
			import { MantineProvider } from "@mantine/core";
			import { UserContextProvider } from "./src/client/contexts/UserContext";
			import Score4SinglePlayer from "./src/client/games/Score4SinglePlayer";
			export function render(record) {
				return renderToString(<MantineProvider><UserContextProvider>
					<Score4SinglePlayer record={record} onMove={() => {}} onRematch={() => {}} />
				</UserContextProvider></MantineProvider>);
			}
		`,
	},
	bundle: true,
	platform: "node",
	format: "cjs",
	write: false,
	loader: { ".css": "empty", ".png": "dataurl" },
});
const loaded = new Module(filename);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(dirname(filename));
loaded._compile(bundle.outputFiles[0].text, filename);
const { render } = loaded.exports;

test("Score4 solo renders before and after the authoritative game arrives", () => {
	const previousWindow = globalThis.window;
	globalThis.window = { location: { href: "http://localhost/?room=test" } };
	try {
		assert.match(render(null), /class="board"/);
		assert.match(render({
			startedAt: new Date().toISOString(),
			game: {
				id: "match", revision: 0,
				board: Array.from({ length: 6 }, () => Array(7).fill(null)),
				turn: "player_one", status: "playing", winner: null,
			},
		}), /class="board"/);
	} finally {
		if (previousWindow === undefined) delete globalThis.window;
		else globalThis.window = previousWindow;
	}
});
