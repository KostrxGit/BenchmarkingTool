import React from "react";
import "./JudgeView.css";

export default function JudgeView({ judgeData, loading }) {
  if (loading) {
    return (
      <div className="judge-loading">
        <div className="spinner"></div>
        <p>Loading judge results...</p>
      </div>
    );
  }

  if (!judgeData || !judgeData.results) {
    return (
      <div className="judge-empty">
        <p>No judge results available</p>
      </div>
    );
  }

  const { results, summary } = judgeData;

  const matches = results.filter((r) => r.status === "match");
  const mismatches = results.filter((r) => r.status === "mismatch");
  const notFound = results.filter((r) => r.status === "not_found");
  const ambiguous = results.filter((r) => r.status === "ambiguous");
  const failed = results.filter((r) => r.status === "retrieval_failed");

  const getStatusIcon = (status) => {
    const icons = {
      match: "✅",
      mismatch: "❌",
      not_found: "⚠️",
      ambiguous: "❓",
      retrieval_failed: "🔴",
    };
    return icons[status] || "❔";
  };

  const getStatusClass = (status) => `status-${status.replace(/_/g, "-")}`;

  const formatValue = (value) => {
    if (value === null || value === undefined) {
      return <span className="value-null">null</span>;
    }
    if (Array.isArray(value)) {
      return (
        <ul className="value-list">
          {value.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      );
    }
    if (typeof value === "object") {
      return (
        <pre className="value-object">{JSON.stringify(value, null, 2)}</pre>
      );
    }
    return <span className="value-text">{String(value)}</span>;
  };

  const ResultCard = ({ result }) => (
    <div className={`result-card ${getStatusClass(result.status)}`}>
      <div className="result-header">
        <span className="result-icon">{getStatusIcon(result.status)}</span>
        <span className="result-path">{result.path}</span>
        <span className={`result-status ${getStatusClass(result.status)}`}>
          {result.status}
        </span>
      </div>
      <div className="result-body">
        <div className="result-comparison">
          <div className="comparison-item">
            <label>Expected:</label>
            <div className="comparison-value">
              {formatValue(result.expected)}
            </div>
          </div>
          <div className="comparison-item">
            <label>Observed:</label>
            <div className="comparison-value">
              {formatValue(result.observed)}
            </div>
          </div>
        </div>
        {result.notes && (
          <div className="result-notes">
            <label>Notes:</label>
            <p>{result.notes}</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="judge-view">
      <div className="judge-header">
        <h2>🏛️ Judge Validation Results</h2>
        <p className="judge-subtitle">
          Automated validation of extracted data against expected values
        </p>
      </div>

      <div className="judge-summary">
        <div className="summary-card">
          <div className="summary-icon">📊</div>
          <div className="summary-content">
            <div className="summary-label">Total Fields</div>
            <div className="summary-value">{summary.counts.total_fields}</div>
          </div>
        </div>
        <div className="summary-card success">
          <div className="summary-icon">✅</div>
          <div className="summary-content">
            <div className="summary-label">Matches</div>
            <div className="summary-value">{summary.counts.match}</div>
          </div>
        </div>
        <div className="summary-card error">
          <div className="summary-icon">❌</div>
          <div className="summary-content">
            <div className="summary-label">Mismatches</div>
            <div className="summary-value">{summary.counts.mismatch}</div>
          </div>
        </div>
        <div className="summary-card warning">
          <div className="summary-icon">⚠️</div>
          <div className="summary-content">
            <div className="summary-label">Not Found</div>
            <div className="summary-value">{summary.counts.not_found}</div>
          </div>
        </div>
        <div className="summary-card score">
          <div className="summary-icon">🎯</div>
          <div className="summary-content">
            <div className="summary-label">Score</div>
            <div className="summary-value">{summary.score.percent}</div>
          </div>
        </div>
      </div>

      {summary.warnings && summary.warnings.length > 0 && (
        <div className="judge-warnings">
          <h3>⚠️ Warnings</h3>
          <ul>
            {summary.warnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="judge-results">
        {mismatches.length > 0 && (
          <section className="results-section">
            <h3 className="section-title error">
              ❌ Mismatches ({mismatches.length})
            </h3>
            <div className="results-grid">
              {mismatches.map((result, idx) => (
                <ResultCard key={idx} result={result} />
              ))}
            </div>
          </section>
        )}

        {notFound.length > 0 && (
          <section className="results-section">
            <h3 className="section-title warning">
              ⚠️ Not Found ({notFound.length})
            </h3>
            <div className="results-grid">
              {notFound.map((result, idx) => (
                <ResultCard key={idx} result={result} />
              ))}
            </div>
          </section>
        )}

        {ambiguous.length > 0 && (
          <section className="results-section">
            <h3 className="section-title ambiguous">
              ❓ Ambiguous ({ambiguous.length})
            </h3>
            <div className="results-grid">
              {ambiguous.map((result, idx) => (
                <ResultCard key={idx} result={result} />
              ))}
            </div>
          </section>
        )}

        {failed.length > 0 && (
          <section className="results-section">
            <h3 className="section-title failed">
              🔴 Retrieval Failed ({failed.length})
            </h3>
            <div className="results-grid">
              {failed.map((result, idx) => (
                <ResultCard key={idx} result={result} />
              ))}
            </div>
          </section>
        )}

        {matches.length > 0 && (
          <section className="results-section">
            {/* <h3 className="section-title success">
              ✅ Matches ({matches.length})
            </h3> */}
            <div className="results-grid">
              {matches.map((result, idx) => (
                <ResultCard key={idx} result={result} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
