const duration = /\b(?:(?:within|in)\s+)?(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|ghante?|ghanta)(?:\s+(?:ke andar|mein))?\b/i;
const deadline = /\b(?:(?:before|by|at)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?|tomorrow(?: morning)?|kal subah(?: tak)?|next week|today)\b/i;

function parseTiming(text) {
  const relative = text.match(duration);
  const requestedDeadline = relative?.[0] ?? text.match(deadline)?.[0] ?? null;
  const deadlineMinutes = relative ? Number(relative[1]) * (/^m/i.test(relative[2]) ? 1 : 60) : null;
  const signals = text.replace(/\b(?:not urgent|no rush|non-urgent)\b/gi, '');
  const urgent = /\b(?:urgent(?:ly)?|asap|stopped|shutdown|band hai|line\s*\d*\s*(?:is )?down|immediately|jaldi)\b/i.test(signals)
    || (deadlineMinutes !== null && deadlineMinutes <= 120);
  return { requestedDeadline, deadlineMinutes, urgency: urgent ? 'urgent' : 'normal' };
}

module.exports = { parseTiming };
