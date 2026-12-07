const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Short, friendly time a post was made, e.g. "Today @ 2:30 PM",
 * "Nov 20 @ 6:30 PM" or, for an earlier year, "Nov 20, 2025 @ 6:30 PM".
 * @param {string} iso ISO 8601 date-time
 * @param {Date} now the current time
 * @returns {string} formatted time
 */
export function when(iso, now = new Date()) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString('en-US',
      {hour: 'numeric', minute: '2-digit'});
  let day = 'Today';
  if (!sameDay(date, now)) {
    const options = {month: 'short', day: 'numeric'};
    if (date.getFullYear() !== now.getFullYear()) {
      options.year = 'numeric';
    }
    day = date.toLocaleDateString('en-US', options);
  }
  return `${day} @ ${time}`;
}
