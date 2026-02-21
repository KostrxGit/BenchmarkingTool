import fs from "fs";
import path from "path";

/**
 * Gets all competitor raw JSON files from upload directory
 * @param {string} uploadDir - Upload directory path
 * @returns {Array<{name: string, file: string}>} - Array of competitor file info
 */
export function getCompetitorFiles(uploadDir) {
  return fs
    .readdirSync(uploadDir)
    .filter(
      (f) =>
        f.startsWith("competitor_") &&
        f.endsWith(".json") &&
        !f.includes("normalized")
    )
    .map((file) => ({
      name: file.replace("competitor_", "").replace(".json", ""),
      file,
    }));
}

/**
 * Gets all normalized baseline files from upload directory
 * @param {string} uploadDir - Upload directory path
 * @returns {string[]} - Array of baseline filenames
 */
export function getBaselineFiles(uploadDir) {
  return fs
    .readdirSync(uploadDir)
    .filter((f) => f.startsWith("baseline") && f.endsWith(".normalized.json"));
}

/**
 * Gets all normalized competitor files from upload directory
 * @param {string} uploadDir - Upload directory path
 * @returns {string[]} - Array of competitor filenames
 */
export function getNormalizedCompetitorFiles(uploadDir) {
  return fs
    .readdirSync(uploadDir)
    .filter(
      (f) => f.startsWith("competitor_") && f.endsWith(".normalized.json")
    );
}

/**
 * Reads and parses a JSON file
 * @param {string} filePath - Full path to JSON file
 * @returns {Object} - Parsed JSON object
 */
export function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * Writes JSON data to file with formatting
 * @param {string} filePath - Full path to output file
 * @param {string|Object} data - Data to write (string or object)
 */
export function writeJsonFile(filePath, data) {
  const content =
    typeof data === "string" ? data : JSON.stringify(data, null, 2);
  fs.writeFileSync(filePath, content);
}

/**
 * Generates a diff filename for comparison results
 * @param {string} nameA - First file name
 * @param {string} nameB - Second file name
 * @returns {string} - Diff filename
 */
export function getDiffFileName(nameA, nameB) {
  const cleanA = nameA.replace(".normalized.json", "");
  const cleanB = nameB.replace(".normalized.json", "");
  return `diff_${cleanA}-${cleanB}.json`;
}

/**
 * Loads all competitor normalized files with their data
 * @param {string} uploadDir - Upload directory path
 * @returns {Array<{name: string, data: Object}>} - Array of competitor data with names
 */
export function loadCompetitorsData(uploadDir) {
  const competitorFiles = fs
    .readdirSync(uploadDir)
    .filter(
      (f) => f.startsWith("competitor_") && f.endsWith(".normalized.json")
    );

  return competitorFiles.map((file) => {
    const name = file
      .replace("competitor_", "")
      .replace(".normalized.json", "");
    const data = JSON.parse(
      fs.readFileSync(path.join(uploadDir, file), "utf8")
    );
    return { name, data };
  });
}
