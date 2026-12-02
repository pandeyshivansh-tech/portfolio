const MS_PER_DAY = 86_400_000;

/**
 * Formats a Date into a UTC YYYY-MM-DD calendar string.
 */
export function formatUtcDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseUtcDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const parsed = new Date(`${dateStr}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Computes current active streak and longest historical streak from YYYY-MM-DD active dates.
 * Steps strictly one calendar day at a time from the latest valid anchor so skipped days are never bridged.
 */
export function computeStreaks(
  activeDates: Set<string>,
  options: { now?: Date; allowLocalAheadDay?: boolean } = {}
): { currentStreak: number; longestStreak: number } {
  if (activeDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const now = options.now ?? new Date();
  const todayUtc = formatUtcDate(now);

  const yesterdayDate = new Date(`${todayUtc}T00:00:00.000Z`);
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
  const yesterdayUtc = formatUtcDate(yesterdayDate);

  const tomorrowDate = new Date(`${todayUtc}T00:00:00.000Z`);
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const maxAnchorDate = options.allowLocalAheadDay ? formatUtcDate(tomorrowDate) : todayUtc;

  const sortedDates = Array.from(activeDates)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();

  if (sortedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Longest consecutive run across all recorded active dates
  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const prev = parseUtcDate(sortedDates[i - 1]);
    const curr = parseUtcDate(sortedDates[i]);
    if (prev && curr && curr.getTime() - prev.getTime() === MS_PER_DAY) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  // Pick the latest date within [yesterdayUtc, maxAnchorDate] as the active streak anchor
  let anchor: string | null = null;
  for (let i = sortedDates.length - 1; i >= 0; i--) {
    const d = sortedDates[i];
    if (d <= maxAnchorDate && d >= yesterdayUtc) {
      anchor = d;
      break;
    }
    if (d < yesterdayUtc) break;
  }

  if (!anchor) {
    return { currentStreak: 0, longestStreak };
  }

  let currentStreak = 0;
  const cursor = parseUtcDate(anchor)!;
  while (activeDates.has(formatUtcDate(cursor))) {
    currentStreak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return { currentStreak, longestStreak };
}
