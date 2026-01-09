import Papa from "papaparse";

export const loadSampleData = async () => {
  const response = await fetch("/src/data/health_data.csv");
  const text = await response.text();

  return new Promise((resolve) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data);
      },
    });
  });
};
