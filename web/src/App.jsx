import React, { useState } from "react";
import ComparisonTable from "./components/ComparisonTable.jsx";
import AdvancedView from "./components/AdvancedView.jsx";
import JudgeView from "./components/JudgeView.jsx";
import "./App.css";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [diffs, setDiffs] = useState([]);
  const [competitors, setCompetitors] = useState([]);
  const [normMain, setNormMain] = useState("");
  const [activeTab, setActiveTab] = useState("normal");
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [judgeData, setJudgeData] = useState(null);
  const [judgeLoading, setJudgeLoading] = useState(false);

  // PDF upload states
  const [baselinePdf, setBaselinePdf] = useState(null);
  const [competitorPdf, setCompetitorPdf] = useState(null);
  const [uploadProgress, setUploadProgress] = useState("");

  async function handleBaselineUpload(e) {
    const file = e.target.files[0];
    if (file) {
      setBaselinePdf(file);
      console.log("✅ Baseline PDF selected:", file.name);
    }
  }

  async function handleCompetitorUpload(e) {
    const file = e.target.files[0];
    if (file) {
      setCompetitorPdf(file);
      console.log("✅ Competitor PDF selected:", file.name);
    }
  }

  async function runFullPipeline() {
    if (!baselinePdf || !competitorPdf) {
      alert("Please upload both PDFs first!");
      return;
    }

    try {
      setLoading(true);
      setUploadProgress("📤 Uploading PDFs...");

      // Step 1: Upload baseline PDF
      const baselineFd = new FormData();
      baselineFd.append("files", baselinePdf);
      baselineFd.append("type", "baseline");

      const baselineRes = await fetch(
        "http://localhost:4000/api/files/upload",
        {
          method: "POST",
          body: baselineFd,
        },
      );
      const baselineJson = await baselineRes.json();
      if (!baselineJson.ok)
        throw new Error("Baseline upload failed: " + baselineJson.error);
      console.log("✅ Baseline uploaded");
      setUploadProgress("✅ Baseline uploaded, uploading competitor...");

      // Step 2: Upload competitor PDF
      const competitorFd = new FormData();
      competitorFd.append("files", competitorPdf);
      competitorFd.append("type", "competitor");

      const competitorRes = await fetch(
        "http://localhost:4000/api/files/upload",
        {
          method: "POST",
          body: competitorFd,
        },
      );
      const competitorJson = await competitorRes.json();
      if (!competitorJson.ok)
        throw new Error("Competitor upload failed: " + competitorJson.error);
      console.log("✅ Competitor uploaded");
      setUploadProgress("✅ Both PDFs uploaded, running full comparison...");

      // Step 3: Run full comparison pipeline
      const pipelineRes = await fetch(
        "http://localhost:4000/api/pipeline/runFullComparison",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        },
      );
      const pipelineJson = await pipelineRes.json();
      if (!pipelineJson.ok)
        throw new Error("Pipeline failed: " + pipelineJson.error);
      console.log("✅ Pipeline completed");
      setUploadProgress("✅ Comparison completed, loading results...");

      // Step 4: Load the results
      const loadRes = await fetch(
        "http://localhost:4000/api/pipeline/loadJsonData",
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );
      const loadJson = await loadRes.json();
      if (!loadJson.ok) throw new Error("Load data failed: " + loadJson.error);

      setNormMain(loadJson.normMain || "");
      setDiffs(Array.isArray(loadJson.diffs) ? loadJson.diffs : []);
      setCompetitors(
        Array.isArray(loadJson.competitors) ? loadJson.competitors : [],
      );

      setUploadProgress("✅ Done! Results are ready.");
      console.log("✅ Full pipeline completed successfully");

      // Automatically trigger AI analysis for advanced view
      if (activeTab === "advanced") {
        await fetchAiAnalysis();
      }
    } catch (err) {
      console.error("❌ Pipeline Error:", err);
      alert("Pipeline failed: " + err.message);
      setUploadProgress("❌ Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAiAnalysis() {
    try {
      setAiLoading(true);
      console.log("🤖 Requesting AI analysis...");

      const r = await fetch("http://localhost:4000/api/pipeline/aiAnalysis", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const j = await r.json();

      if (!j.ok) throw new Error(j.error);

      setAiAnalysis(j.analysis);
      console.log("✅ Received AI analysis");
    } catch (err) {
      console.error("❌ AI Analysis Error:", err);
      alert("Failed to load AI analysis: " + err.message);
    } finally {
      setAiLoading(false);
    }
  }

  async function fetchJudgeResults() {
    try {
      setJudgeLoading(true);
      console.log("📊 Requesting Judge results...");

      const r = await fetch("http://localhost:4000/api/judge/results", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const j = await r.json();

      if (!j.ok) throw new Error(j.error);

      setJudgeData(j.data);
      console.log("✅ Received Judge results");
    } catch (err) {
      console.error("❌ Judge Results Error:", err);
      alert("Failed to load Judge results: " + err.message);
    } finally {
      setJudgeLoading(false);
    }
  }

  async function handleTabChange(tab) {
    setActiveTab(tab);

    // If switching to advanced tab and we have data but no AI analysis yet
    if (tab === "advanced" && normMain && !aiAnalysis && !aiLoading) {
      await fetchAiAnalysis();
    }

    // If switching to judge tab and we don't have judge data yet
    if (tab === "judge" && !judgeData && !judgeLoading) {
      await fetchJudgeResults();
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">Product Benchmark Analysis</h1>
        <p className="app-subtitle">
          Upload PDFs and get comprehensive competitive analysis
        </p>
      </header>

      {/* PDF Upload Section */}
      <div className="upload-section">
        <div className="upload-grid">
          <div className="upload-box">
            <h3 className="upload-title">
              <span className="upload-icon">📁</span>
              Your Company Products
            </h3>
            <p className="upload-description">
              Upload your company's product datasheet (PDF)
            </p>
            <label className="file-input-label">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleBaselineUpload}
                disabled={loading}
                className="file-input"
              />
              <span className="file-input-button">
                {baselinePdf ? "✓ " + baselinePdf.name : "Choose PDF"}
              </span>
            </label>
          </div>

          <div className="upload-box">
            <h3 className="upload-title">
              <span className="upload-icon">📄</span>
              Competitor Products
            </h3>
            <p className="upload-description">
              Upload competitor's product datasheet (PDF)
            </p>
            <label className="file-input-label">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleCompetitorUpload}
                disabled={loading}
                className="file-input"
              />
              <span className="file-input-button">
                {competitorPdf ? "✓ " + competitorPdf.name : "Choose PDF"}
              </span>
            </label>
          </div>
        </div>

        <button
          onClick={runFullPipeline}
          disabled={loading || !baselinePdf || !competitorPdf}
          className={`analyze-button ${loading ? "loading" : ""}`}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Processing...
            </>
          ) : (
            <>🚀 Analyze & Compare</>
          )}
        </button>

        {uploadProgress && (
          <div className="progress-message">{uploadProgress}</div>
        )}
      </div>

      {(diffs.length > 0 || competitors.length > 0 || aiAnalysis) && (
        <div className="results-section">
          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button
              className={`tab-button ${
                activeTab === "advanced" ? "active" : ""
              }`}
              onClick={() => handleTabChange("advanced")}
            >
              <span className="tab-icon">✨</span>
              Advantages View
            </button>
            <button
              className={`tab-button ${activeTab === "normal" ? "active" : ""}`}
              onClick={() => handleTabChange("normal")}
            >
              <span className="tab-icon">📊</span>
              Table View
            </button>
            <button
              className={`tab-button ${activeTab === "judge" ? "active" : ""}`}
              onClick={() => handleTabChange("judge")}
            >
              <span className="tab-icon">🏛️</span>
              Judge Results
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === "normal" ? (
              <ComparisonTable
                mainName="Example"
                normMain={normMain}
                diffs={diffs}
                competitors={competitors}
              />
            ) : activeTab === "advanced" ? (
              <AdvancedView analysis={aiAnalysis} loading={aiLoading} />
            ) : (
              <JudgeView judgeData={judgeData} loading={judgeLoading} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
