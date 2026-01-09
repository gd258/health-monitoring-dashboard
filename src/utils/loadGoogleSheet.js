import Papa from "papaparse";

export const loadGoogleSheet = async () => {
  const url =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRebk9ug-29-zjHe1gaRLikqieKWcWTGEJAzJO9UgPJjUpTwtxO3nbPvrfWAwFNJTYUFpm35X2R6gIn/pub?gid=0&single=true&output=csv";

  const response = await fetch(url);
  const text = await response.text();

  return new Promise((resolve) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
    });
  });
};
