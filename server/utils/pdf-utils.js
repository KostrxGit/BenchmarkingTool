import fs from "fs";
import { PDFDocument } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import path from "path";

// Configure pdfjs worker
pdfjsLib.GlobalWorkerOptions.standardFontDataUrl = path.join(
  process.cwd(),
  "node_modules/pdfjs-dist/standard_fonts/"
);

/**
 * Extracts English-only sections from multilingual text
 * @param {string} fullText - The full text to process
 * @returns {string} - English-only text sections
 */
export function findEnglishText(fullText) {
  const text = fullText;

  // Look for language section headers in multilingual PDFs
  // These are typically formatted as standalone section headers
  const languageHeaders = [
    { pattern: /\bESPAÑOL\b/m, lang: "Spanish" },
    { pattern: /\bFRANÇAIS\b/m, lang: "French" },
    { pattern: /\bDEUTSCH\b/m, lang: "German" },
    { pattern: /\bPORTUGUÊS\b/m, lang: "Portuguese" },
    { pattern: /\bITALIANO\b/m, lang: "Italian" },
    { pattern: /\b中文\b/m, lang: "Chinese" },
  ];

  let firstNonEnglishPos = text.length;
  let detectedLang = null;

  // Find the earliest position where a non-English language section starts
  for (const header of languageHeaders) {
    const match = text.search(header.pattern);
    if (match !== -1 && match < firstNonEnglishPos && match > 1000) {
      // Require match to be after position 1000 to avoid false positives in TOC
      firstNonEnglishPos = match;
      detectedLang = header.lang;
    }
  }

  if (detectedLang) {
    console.log(
      `🌍 Detected ${detectedLang} section header at position ${firstNonEnglishPos}`
    );
    console.log(
      `📝 Extracting English content from start to position ${firstNonEnglishPos}`
    );

    // Extract English section (from start to first non-English section)
    // Go back a bit to catch the section boundary cleanly
    const cutoffPos = Math.max(0, firstNonEnglishPos - 50);
    const englishText = text.slice(0, cutoffPos).trim();

    console.log(
      `✅ Extracted ${englishText.length} characters of English text`
    );
    console.log(
      `📊 Estimated word count: ${
        englishText.split(/\s+/).filter((w) => w.length > 0).length
      }`
    );

    return englishText;
  }

  // No non-English content detected, return full text
  console.log("⚠️ No non-English sections detected, returning full text");
  return text;
}

/**
 * Removes pages with minimal text content from a PDF
 * @param {string} inputPath - Path to input PDF
 * @param {string} outputPath - Path to save filtered PDF
 * @param {number} minChars - Minimum characters required to keep a page
 * @returns {Promise<Object>} - Statistics about filtered pages
 */
export async function removeImagePages(inputPath, outputPath, minChars = 50) {
  const buffer = fs.readFileSync(inputPath);
  const uint8array = new Uint8Array(buffer);

  // 1) Extract text per page using pdfjs-dist
  const pdf = await pdfjsLib.getDocument({ data: uint8array }).promise;
  const total = pdf.numPages;
  const keepIndices = [];

  for (let pageNum = 1; pageNum <= total; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => it.str)
      .join("")
      .trim();

    // Keep pages with >= minChars characters
    if (text.length >= minChars) keepIndices.push(pageNum - 1);
  }

  // If nothing remained, keep at least the first page to avoid empty PDF
  if (keepIndices.length === 0) keepIndices.push(0);

  // 2) Copy kept pages to new PDF (pdf-lib)
  const srcDoc = await PDFDocument.load(buffer);
  const dstDoc = await PDFDocument.create();
  const copied = await dstDoc.copyPages(srcDoc, keepIndices);
  copied.forEach((p) => dstDoc.addPage(p));
  const optimized = await dstDoc.save();
  fs.writeFileSync(outputPath, optimized);

  const kept = keepIndices.length;
  const removed = total - kept;
  console.log(
    `✅ Filtered PDF saved: ${outputPath} (kept ${kept}/${total}, removed ${removed})`
  );

  return { outputPath, kept, removed, total, keepIndices };
}

/**
 * Compresses a PDF file
 * @param {string} input - Path to input PDF
 * @param {string} output - Path to save compressed PDF
 */
export async function compressPDF(input, output) {
  const buffer = fs.readFileSync(input);
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const compressed = await pdfDoc.save({
    useObjectStreams: true,
    compress: true,
  });
  fs.writeFileSync(output, compressed);
  console.log(`✅ Compressed PDF saved to ${output}`);
}
