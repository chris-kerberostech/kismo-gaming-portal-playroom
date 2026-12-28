export function nextGameStatAwareAlarm(
	gameDeadline: number | null,
	outboxDeadline: number | null,
	now: number,
	recovery: boolean,
): number | null {
	const deadlines = [gameDeadline, outboxDeadline]
		.filter((value): value is number => value !== null && (!recovery || value > now));
	if (recovery) deadlines.push(now + 1_000);
	return deadlines.length ? Math.min(...deadlines) : null;
}
