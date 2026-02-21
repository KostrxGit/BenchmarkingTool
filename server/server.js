import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import { createRequire } from "module";

// PDF utilities
import {
  findEnglishText,
  removeImagePages,
  compressPDF,
} from "./utils/pdf-utils.js";

// OpenAI service
import {
  extractProductData,
  normalizeProductData,
  compareProducts,
  performCompetitiveAnalysis,
} from "./services/openai-service.js";

// File utilities
import {
  getCompetitorFiles,
  getBaselineFiles,
  getNormalizedCompetitorFiles,
  readJsonFile,
  writeJsonFile,
  getDiffFileName,
  loadCompetitorsData,
} from "./utils/file-utils.js";

// PDF parser (CommonJS)
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));

// Setup upload directory
const UPLOAD_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({ dest: UPLOAD_DIR });

// ===== ROUTES =====

/**
 * POST /api/files/upload
 * Uploads PDF files and extracts product data
 */
app.post("/api/files/upload", upload.array("files"), async (req, res) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({ ok: false, error: "No files uploaded" });
    }

    const fileType = req.body.type || "unknown"; // 'baseline' or 'competitor'
    const results = [];

    for (const file of req.files) {
      // Read PDF locally
      const originalPath = file.path;
      const buffer = fs.readFileSync(file.path);
      let parsed = await pdfParse(buffer);
      console.log("📘 Extracted text length:", parsed.text.length);

      // Process large PDFs - remove image-only pages
      if (parsed.text.length > 100000) {
        console.log("⚙️ Large PDF detected – removing low-text pages...");
        const filteredPath = path.join(
          UPLOAD_DIR,
          `filtered_${file.originalname}`,
        );
        await removeImagePages(originalPath, filteredPath, 50);

        const compressedPath = path.join(
          UPLOAD_DIR,
          `compressed_${file.originalname}`,
        );
        await compressPDF(filteredPath, compressedPath);

        // Re-read compressed document
        const compressedBuf = fs.readFileSync(compressedPath);
        parsed = await pdfParse(compressedBuf);
        console.log(
          "📄 Filtered + compressed text length:",
          parsed.text.length,
        );
      }

      // Extract English-only sections
      const englishOnly = findEnglishText(parsed.text);
      console.log("🇬🇧 English-only text length:", englishOnly.length);

      // Extract product data using OpenAI
      const useChunking = englishOnly.length > 100000;
      const extracted = await extractProductData(englishOnly, useChunking);

      // Save to appropriate file based on type
      let savedFileName;
      if (fileType === "baseline") {
        savedFileName = "example.json";
      } else if (fileType === "competitor") {
        // Extract company name from filename or use default
        const baseName = file.originalname.replace(".pdf", "").toLowerCase();
        savedFileName = `competitor_${baseName}.json`;
      } else {
        savedFileName = `unknown_${file.originalname}.json`;
      }

      const savePath = path.join(UPLOAD_DIR, savedFileName);
      fs.writeFileSync(savePath, JSON.stringify(extracted, null, 2));
      console.log(`✅ Saved extracted data to: ${savedFileName}`);

      // Store results
      results.push({
        file: file.originalname,
        savedAs: savedFileName,
        raw: JSON.stringify(extracted, null, 2),
      });
    }

    res.json({ ok: true, results });
  } catch (err) {
    console.error("❌ Error in /api/files/upload:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * POST /api/pipeline/extract
 * Extracts product data from text
 */
app.post("/api/pipeline/extract", async (req, res) => {
  try {
    const { extractedText } = req.body;
    const extracted = await extractProductData(extractedText, false);
    res.json({ ok: true, raw: JSON.stringify(extracted, null, 2) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/**
 * POST /api/pipeline/normalize
 * Normalizes raw JSON product data
 */
app.post("/api/pipeline/normalize", async (req, res) => {
  try {
    console.log("Normalizing JSON...");
    const { rawJson } = req.body;
    const normalized = await normalizeProductData(rawJson);
    res.json({ ok: true, normalized });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/**
 * POST /api/pipeline/compare
 * Compares baseline with competitors
 */
app.post("/api/pipeline/compare", async (req, res) => {
  try {
    console.log("Comparing JSON...");
    const { baselineNormalized, competitorsNormalized } = req.body;

    const baseline = JSON.parse(baselineNormalized);
    const competitors = competitorsNormalized.map((x) => JSON.parse(x));

    const diff = await compareProducts(baseline, competitors);
    res.json({ ok: true, diff });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/**
 * POST /api/persist/baseline
 * Saves baseline normalized JSON
 */
app.post("/api/persist/baseline", async (req, res) => {
  try {
    console.log("Persisting baseline JSON...");
    const { normalizedJson } = req.body;
    writeJsonFile(
      path.join(UPLOAD_DIR, "baseline.normalized.json"),
      normalizedJson,
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/**
 * POST /api/pipeline/runFullComparison
 * Runs complete normalization and comparison pipeline
 */
app.post("/api/pipeline/runFullComparison", async (req, res) => {
  try {
    console.log("🚀 Starting full normalization + comparison pipeline...");

    // ===============================
    //  NORMALIZE ALL FILES
    // ===============================

    const baselineRawPath = path.join(UPLOAD_DIR, "example.json");
    if (!fs.existsSync(baselineRawPath)) {
      return res.status(400).json({
        ok: false,
        error: `Baseline file not found: ${baselineRawPath}`,
      });
    }

    // Find competitor raw files
    const competitorRawFiles = getCompetitorFiles(UPLOAD_DIR);

    if (competitorRawFiles.length === 0) {
      return res
        .status(400)
        .json({ ok: false, error: "No competitor JSON files found." });
    }

    // Normalize baseline
    console.log("🧩 Normalizing baseline.json...");
    const baselineRaw = fs.readFileSync(baselineRawPath, "utf8");
    const normMain = await normalizeProductData(baselineRaw);
    const baselineNormPath = path.join(UPLOAD_DIR, "baseline.normalized.json");
    writeJsonFile(baselineNormPath, normMain);
    console.log(`✅ Saved normalized baseline: ${baselineNormPath}`);

    // Normalize competitors
    for (const comp of competitorRawFiles) {
      console.log(`⚙️ Normalizing ${comp.file}...`);
      const raw = fs.readFileSync(path.join(UPLOAD_DIR, comp.file), "utf8");
      const normComp = await normalizeProductData(raw);

      const normPath = path.join(
        UPLOAD_DIR,
        `competitor_${comp.name}.normalized.json`,
      );
      writeJsonFile(normPath, normComp);
      console.log(`✅ Saved normalized competitor: ${normPath}`);
    }

    // ===============================
    //  COMPARE BASELINE × COMPETITORS
    // ===============================

    console.log("🔍 Starting baseline-to-competitors comparison...");

    const baselineFiles = getBaselineFiles(UPLOAD_DIR);
    const competitorFiles = getNormalizedCompetitorFiles(UPLOAD_DIR);
    const diffs = [];

    // Compare baseline with each competitor
    for (const base of baselineFiles) {
      for (const comp of competitorFiles) {
        const nameA = base.replace(".normalized.json", "");
        const nameB = comp.replace(".normalized.json", "");
        console.log(`🆚 Comparing ${nameA} vs ${nameB}...`);

        const dataA = readJsonFile(path.join(UPLOAD_DIR, base));
        const dataB = readJsonFile(path.join(UPLOAD_DIR, comp));

        const diffJson = await compareProducts(dataA, [dataB]);
        const diffPath = path.join(UPLOAD_DIR, getDiffFileName(base, comp));
        writeJsonFile(diffPath, diffJson);
        console.log(`💾 Saved diff: ${diffPath}`);

        diffs.push({ name: `${nameA}-${nameB}`, diffJson });
      }
    }

    // ===============================
    //  RETURN RESULTS
    // ===============================

    res.json({
      ok: true,
      normMain,
      diffs,
    });
  } catch (err) {
    console.error("❌ runFullComparison error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * GET /api/pipeline/aiAnalysis
 * Performs AI-powered competitive analysis
 */
app.get("/api/pipeline/aiAnalysis", async (req, res) => {
  try {
    console.log("🤖 Starting AI-powered competitive analysis...");

    //  Load baseline data
    const baselinePath = path.join(UPLOAD_DIR, "baseline.normalized.json");
    if (!fs.existsSync(baselinePath)) {
      return res
        .status(400)
        .json({ ok: false, error: "Baseline normalized file not found" });
    }
    const baselineData = readJsonFile(baselinePath);

    //  Load all competitor normalized files
    const competitorsData = loadCompetitorsData(UPLOAD_DIR);

    if (competitorsData.length === 0) {
      return res
        .status(400)
        .json({ ok: false, error: "No competitor files found" });
    }

    //  Perform AI analysis
    const analysis = await performCompetitiveAnalysis(
      baselineData,
      competitorsData,
    );

    //  Save analysis to file
    const analysisPath = path.join(UPLOAD_DIR, "ai_analysis.json");
    writeJsonFile(analysisPath, analysis);
    console.log(`✅ Saved AI analysis: ${analysisPath}`);

    //  Return to frontend
    res.json({
      ok: true,
      analysis,
    });
  } catch (err) {
    console.error("❌ AI Analysis error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * GET /api/pipeline/loadJsonData
 * Loads existing comparison data for frontend display
 */
app.get("/api/pipeline/loadJsonData", async (req, res) => {
  try {
    console.log("📂 Loading existing JSON data for frontend...");

    // Load baseline normalized data
    const baselinePath = path.join(UPLOAD_DIR, "baseline.normalized.json");
    let normMain = "";
    if (fs.existsSync(baselinePath)) {
      normMain = fs.readFileSync(baselinePath, "utf8");
    }

    // Load all diff files
    const diffFiles = fs
      .readdirSync(UPLOAD_DIR)
      .filter((f) => f.startsWith("diff_") && f.endsWith(".json"));

    const diffs = diffFiles.map((file) => {
      const name = file
        .replace("diff_baseline-competitor_", "")
        .replace(".json", "");
      const diffJson = fs.readFileSync(path.join(UPLOAD_DIR, file), "utf8");
      return { name, diffJson };
    });

    // Load all competitor normalized files
    const competitorFiles = getNormalizedCompetitorFiles(UPLOAD_DIR);
    const competitors = competitorFiles.map((file) => {
      const name = file
        .replace("competitor_", "")
        .replace(".normalized.json", "");
      const normJson = fs.readFileSync(path.join(UPLOAD_DIR, file), "utf8");
      return { name, normJson };
    });

    console.log(
      `✅ Loaded: normMain=${!!normMain}, diffs=${diffs.length}, competitors=${
        competitors.length
      }`,
    );

    res.json({
      ok: true,
      normMain,
      diffs,
      competitors,
    });
  } catch (err) {
    console.error("❌ Load JSON data error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * GET /api/judge/results
 * Returns the judge validation results from example_judge.json
 */
app.get("/api/judge/results", async (req, res) => {
  try {
    console.log("📊 Loading judge results...");

    const judgePath = path.join(UPLOAD_DIR, "example_judge.json");

    if (!fs.existsSync(judgePath)) {
      return res.status(404).json({
        ok: false,
        error: "Judge results file not found",
      });
    }

    const judgeData = JSON.parse(fs.readFileSync(judgePath, "utf8"));

    console.log(
      `✅ Loaded judge results: ${
        judgeData.results?.length || 0
      } fields validated`,
    );

    res.json({
      ok: true,
      data: judgeData,
    });
  } catch (err) {
    console.error("❌ Load judge results error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = 4000;
app.listen(PORT, () =>
  console.log(`🚀 API running on http://localhost:${PORT}`),
);
