import React, { useState } from "react";
import "./AdvancedView.css";

export default function AdvancedView({ analysis, loading }) {
  const [activeSection, setActiveSection] = useState("advantages");

  if (loading) {
    return (
      <div className="advanced-loading">
        <div className="loading-spinner"></div>
        <p>AI is analyzing product differences...</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="advanced-empty">
        <p>
          No AI analysis available yet. Click "Load Comparison Data" to begin.
        </p>
      </div>
    );
  }

  const {
    summary,
    competitive_advantages,
    improvement_opportunities,
    detailed_comparison,
  } = analysis;

  const advantagesCount = competitive_advantages?.length || 0;
  const improvementsCount = improvement_opportunities?.length || 0;
  const differencesCount = detailed_comparison?.length || 0;

  return (
    <div className="advanced-view">
      {/* Main Title */}
      <div className="analysis-header">
        <h1 className="analysis-title">
          <span className="Example-text">Example</span> Competitive Analysis
        </h1>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card advantages-card">
          <div className="card-number">{advantagesCount}</div>
          <div className="card-label">ADVANTAGES</div>
        </div>
        <div className="summary-card improvements-card">
          <div className="card-number">{improvementsCount}</div>
          <div className="card-label">AREAS TO IMPROVE</div>
        </div>
        <div className="summary-card differences-card">
          <div className="card-number">{differencesCount}</div>
          <div className="card-label">DIFFERENCES</div>
        </div>
      </div>

      {/* Section Selector */}
      <div className="section-selector">
        <button
          className={`section-button ${activeSection === "advantages" ? "active" : ""}`}
          onClick={() => setActiveSection("advantages")}
        >
          <span className="section-icon">✓</span>
          Where Example Excels
        </button>
        <button
          className={`section-button ${activeSection === "improvements" ? "active" : ""}`}
          onClick={() => setActiveSection("improvements")}
        >
          <span className="section-icon">⚡</span>
          Areas to Improve
        </button>
      </div>

      {/* Content Area */}
      <div className="content-area">
        {activeSection === "advantages" &&
          competitive_advantages &&
          competitive_advantages.length > 0 && (
            <div className="comparison-grid">
              {competitive_advantages.map((advantage, idx) => (
                <div key={idx} className="comparison-card advantage-card">
                  <div className="card-header">
                    <h3 className="card-title">{advantage.feature}</h3>
                    {advantage.importance && (
                      <span
                        className={`badge badge-${advantage.importance.toLowerCase()}`}
                      >
                        {advantage.importance.toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="card-comparison">
                    <div className="comparison-side example-side">
                      <div className="side-label">EXAMPLE</div>
                      <div className="side-value">
                        {advantage.example_value ||
                          advantage.description ||
                          "Available"}
                      </div>
                    </div>
                    <div className="vs-divider">VS</div>
                    <div className="comparison-side competitor-side">
                      <div className="side-label">
                        {advantage.competitors_lacking &&
                        advantage.competitors_lacking.length > 0
                          ? advantage.competitors_lacking[0].toUpperCase()
                          : "COMPETITORS"}
                      </div>
                      <div className="side-value">
                        {advantage.competitor_value || "Not available"}
                      </div>
                    </div>
                  </div>

                  {advantage.description && advantage.example_value && (
                    <div className="card-description">
                      {advantage.description}
                    </div>
                  )}

                  {advantage.category && (
                    <div className="card-footer">
                      <span className="category-tag">{advantage.category}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

        {activeSection === "improvements" &&
          improvement_opportunities &&
          improvement_opportunities.length > 0 && (
            <div className="comparison-grid">
              {improvement_opportunities.map((opportunity, idx) => (
                <div key={idx} className="comparison-card improvement-card">
                  <div className="card-header">
                    <h3 className="card-title">{opportunity.feature}</h3>
                    {opportunity.priority && (
                      <span
                        className={`badge badge-${opportunity.priority.toLowerCase()}`}
                      >
                        {opportunity.priority.toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="card-comparison">
                    <div className="comparison-side example-side">
                      <div className="side-label">EXAMPLE</div>
                      <div className="side-value">
                        {opportunity.example_value ||
                          opportunity.current_state ||
                          "Limited"}
                      </div>
                    </div>
                    <div className="vs-divider">VS</div>
                    <div className="comparison-side competitor-side">
                      <div className="side-label">
                        {opportunity.competitor_name
                          ? opportunity.competitor_name.toUpperCase()
                          : "COMPETITOR"}
                      </div>
                      <div className="side-value">
                        {opportunity.competitor_value ||
                          opportunity.competitor_advantage ||
                          "Enhanced"}
                      </div>
                    </div>
                  </div>

                  {opportunity.description && (
                    <div className="card-description">
                      {opportunity.description}
                    </div>
                  )}

                  {opportunity.recommendation && (
                    <div className="card-recommendation">
                      <strong>Recommendation:</strong>{" "}
                      {opportunity.recommendation}
                    </div>
                  )}

                  {opportunity.category && (
                    <div className="card-footer">
                      <span className="category-tag">
                        {opportunity.category}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
