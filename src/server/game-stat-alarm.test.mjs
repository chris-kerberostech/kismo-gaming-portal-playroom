import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./game-stat-alarm.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { nextGameStatAwareAlarm } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

test("the outbox and game timer share the earliest deadline", () => {
	assert.equal(nextGameStatAwareAlarm(5000, 3000, 1000, false), 3000);
	assert.equal(nextGameStatAwareAlarm(2000, 3000, 1000, false), 2000);
	assert.equal(nextGameStatAwareAlarm(null, null, 1000, false), null);
});

test("recovery schedules a future alarm without repeatedly rescheduling a due event", () => {
	assert.equal(nextGameStatAwareAlarm(900, 1000, 1000, true), 2000);
	assert.equal(nextGameStatAwareAlarm(1500, 1000, 1000, true), 1500);
	assert.equal(nextGameStatAwareAlarm(null, null, 1000, true), 2000);
});
