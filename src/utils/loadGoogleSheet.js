// src/utils/loadGoogleSheet.js

const SPREADSHEET_ID = "1OE7GZi7dxleizDsqid_YCt7-PHDr540JrODLARCtsy8";
const GID = "0";

const CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${GID}`;

// Small CSV parser (no external libs)
function parseCSV(text) {
  return text
    .trim()
    .split("\n")
    .map((row) =>
      row
        .split(",")
        .map((cell) => cell.replace(/^"|"$/g, "").trim())
    );
}

// Normalize headers safely
function normalizeHeader(h) {
  return h
    .toLowerCase()
    .replace(/\s+/g, "")      // remove spaces
    .replace(/[%()]/g, "");   // remove symbols
}

export async function loadGoogleSheet() {
  const res = await fetch(CSV_URL, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch Google Sheet");
  }

  const text = await res.text();
  const sheetData = parseCSV(text);

  const [rawHeaders, ...rows] = sheetData;

  const index = Object.fromEntries(
    rawHeaders.map((h, i) => [normalizeHeader(h), i])
  );

  return rows.map((row) => ({
    timestamp: row[index.timestamp],
    heartRate: Number(row[index.heartrate]),
    temperature: Number(row[index.temperature]),
    spo2: Number(row[index.spo2]),
    systolic: Number(row[index.systolic]),
    diastolic: Number(row[index.diastolic]),
    humidity: Number(row[index.humidity]),
  }));
}
