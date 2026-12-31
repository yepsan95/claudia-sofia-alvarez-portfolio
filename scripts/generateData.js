import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";
import generateWorksByYearData from "./generateWorksByYearData.js";
import generatePerformancesData from "./generatePerformancesData.js";

const WORKS_SPREADSHEET_ID = "1uH2Xx2KBLWT2f7Jlp5b0dzSGV7_AV1d1";
const PERFORMANCES_SPREADSHEET_ID =
  "1o549ZhpZ5v2Zuj9E7_o-KDZtIAguMECBB-s4LQ_7Wbk";

const getExportUrl = (spreadsheetId) =>
  `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=xlsx`;

const generateData = async () => {
  await generateWorksData();
  await generatePerformancesJson();
};

const generateWorksData = async () => {
  const buffer = await fetchFromGoogleDrive(WORKS_SPREADSHEET_ID, "works");
  const json = await parseExcelToJson(buffer);
  writeJsonFile(json, "./src/data/worksData.json");
  console.log("✅ Done! Works JSON generated successfully.");
  const worksByYear = generateWorksByYearData(json);
  writeJsonFile(worksByYear, "./src/data/worksByYear.json", {
    preserveDescendingYearKeys: true,
  });
};

const generatePerformancesJson = async () => {
  const buffer = await fetchFromGoogleDrive(
    PERFORMANCES_SPREADSHEET_ID,
    "performances",
  );
  const json = await parseExcelToJson(buffer);
  const performances = generatePerformancesData(json);
  writeJsonFile(performances, "./src/data/performancesData.json");
  console.log("✅ Done! Performances JSON generated successfully.");
};

const fetchFromGoogleDrive = async (spreadsheetId, label) => {
  console.log(`⬇️ Downloading ${label} spreadsheet from Google Drive...`);
  const response = await fetch(getExportUrl(spreadsheetId));
  if (!response.ok) {
    throw new Error(
      `Could not download the ${label} spreadsheet (HTTP ${response.status}). Make sure it is shared as "Anyone with the link can view".`,
    );
  }
  const buffer = await response.arrayBuffer();
  return buffer;
};

const parseExcelToJson = async (buffer) => {
  console.log("📊 Parsing Excel...");
  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
  });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(sheet, {
    defval: null,
    raw: true,
    dateNF: "yyyy-mm-dd",
  });
  return json;
};

const writeJsonFile = (json, filePath, options = {}) => {
  console.log(`📝 Writing ${filePath}...`);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const content = options.preserveDescendingYearKeys
    ? stringifyObjectWithOrderedKeys(json)
    : JSON.stringify(json, null, 2);
  fs.writeFileSync(filePath, content);
};

const stringifyObjectWithOrderedKeys = (json) => {
  const orderedEntries = Object.entries(json).sort(
    ([yearA], [yearB]) => Number(yearB) - Number(yearA),
  );

  const lines = orderedEntries.map(([year, works]) => {
    const worksJson = JSON.stringify(works, null, 2).replace(/\n/g, "\n  ");
    return `  ${JSON.stringify(year)}: ${worksJson}`;
  });

  return `{\n${lines.join(",\n")}\n}`;
};

generateData().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
