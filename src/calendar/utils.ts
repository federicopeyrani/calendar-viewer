/**
 * Number of minutes in a quarter hour (15 minutes)
 */
export const MINUTES_PER_QUARTER_HOUR = 15;

/**
 * Number of quarter hours in a day (24 hours * 4 quarters per hour = 96)
 */
export const QUARTERS_PER_DAY = 24 * 4;

/**
 * Get the total number of rows in the calendar grid.
 * Each row represents a quarter hour (15 minutes).
 */
export const getCalendarRows = (): number => QUARTERS_PER_DAY;

/**
 * Convert a time string (HH:MM) to the grid row index (1-based).
 * @param time Time in HH:MM format
 * @returns Grid row number (1-based)
 */
export const timeToGridRow = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  const totalMinutes = (hours ?? 0) * 60 + (minutes ?? 0);
  const quarterHour = Math.floor(totalMinutes / MINUTES_PER_QUARTER_HOUR);
  return quarterHour + 1; // 1-based
};

/**
 * Calculate how many rows an event should span based on duration in minutes.
 * @param durationMinutes Duration in minutes
 * @returns Number of rows to span
 */
export const durationToRowSpan = (durationMinutes: number): number => {
  return Math.ceil(durationMinutes / MINUTES_PER_QUARTER_HOUR);
};

/**
 * Calculate the duration in minutes between two times.
 * @param startTime Start time in HH:MM format
 * @param endTime End time in HH:MM format
 * @returns Duration in minutes
 */
export const calculateDuration = (
  startTime: string,
  endTime: string,
): number => {
  const [startHours, startMinutes] = startTime.split(":").map(Number);
  const [endHours, endMinutes] = endTime.split(":").map(Number);

  const startTotalMinutes = (startHours ?? 0) * 60 + (startMinutes ?? 0);
  const endTotalMinutes = (endHours ?? 0) * 60 + (endMinutes ?? 0);

  return endTotalMinutes - startTotalMinutes;
};
