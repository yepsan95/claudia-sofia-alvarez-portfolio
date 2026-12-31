/*
 * Normalizes the performances spreadsheet rows.
 *
 * performanceDate comes from XLSX as a Date built in the machine's local
 * time zone. Converting it with toISOString() can shift the day when the
 * script runs east of UTC, so it is turned into a plain "yyyy-mm-dd" string
 * using local date parts instead.
 */
const toDateString = (value) => {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return null;
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const generatePerformancesData = (data) =>
  data
    .filter((performance) => performance.id !== null)
    .map((performance) => ({
      ...performance,
      performanceDate: toDateString(performance.performanceDate),
    }))
    .sort((performanceA, performanceB) =>
      (performanceB.performanceDate ?? "").localeCompare(
        performanceA.performanceDate ?? "",
      ),
    );

export default generatePerformancesData;
