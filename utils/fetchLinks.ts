import axios from "axios";

/**
 * Fetches YouTube video links from a specific column in Google Sheets.
 *
 * @param column - The column letter (e.g., "A", "B", "C") representing the video category
 * @returns An array of video links as strings
 */
export const fetchLinksFromColumn = async (
  column: string = "B"
): Promise<string[]> => {
  const API_KEY = "AIzaSyBye6_OXMPffqUVbMlw4Ma1f_cj5SId6Jw";
  const SHEET_ID = "1duVhyAx5NV5oAIXOrQx8vq6LG3eSMs5dW8wDUH6GZZc";
  const SHEET_NAME = "Sheet1";

  if (!column.match(/^[A-Z]$/)) {
    console.error(`❌ Invalid column: "${column}"`);
    return [];
  }

  const RANGE = `${column}1:${column}1000`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${SHEET_NAME}!${RANGE}?key=${API_KEY}`;

  console.log("📡 Fetching YouTube links from:", url);

  try {
    const res = await axios.get<{ values: string[][] }>(url);
    if (Array.isArray(res.data.values)) {
      return res.data.values.flat();
    } else {
      console.warn("⚠️ No data returned from sheet.");
      return [];
    }
  } catch (err: any) {
    console.error(
      "❌ Error fetching sheet data:",
      err.response?.data || err.message
    );
    return [];
  }
};
