import React, { useState, useMemo } from "react";
import "./ComparisonTable.css";

export default function ComparisonTable({ mainName, normMain, diffs, competitors }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

  if (!normMain) {
    return (
      <div className="no-data">
        <p>No data available</p>
      </div>
    );
  }

  //  Parse baseline (main)
  let baselineParsed;
  try {
    baselineParsed = JSON.parse(normMain);
  } catch (e) {
    console.error("❌ Invalid JSON in normMain:", e);
    return (
      <div className="error-message">
        <p>Error: Invalid baseline JSON format</p>
      </div>
    );
  }

  const baselineProducts = baselineParsed.products || [baselineParsed];

  //  Parse competitors from diffs
  const diffCompetitors = (diffs || [])
    .map((d) => {
      try {
        const parsed = JSON.parse(d.diffJson);
        return {
          name: d.name,
          data: parsed.products || [parsed],
        };
      } catch (err) {
        console.error("❌ Invalid JSON in diff file:", d.name, err);
        return null;
      }
    })
    .filter(Boolean);

  //  Parse competitors from normalized files
  const normalizedCompetitors = (competitors || [])
    .map((c) => {
      try {
        const parsed = JSON.parse(c.normJson);
        return {
          name: c.name,
          data: parsed.products || [parsed],
        };
      } catch (err) {
        console.error("❌ Invalid JSON in competitor file:", c.name, err);
        return null;
      }
    })
    .filter(Boolean);

  //  Combine baseline + all competitors
  const allProducts = [
    ...baselineProducts.map((p) => ({
      ...p,
      source: mainName || p.manufacturer || "Main",
    })),
    ...normalizedCompetitors.flatMap((c) =>
      c.data.map((p) => ({
        ...p,
        source: p.manufacturer || c.name || "Unknown",
      }))
    ),
  ];

  //  Collect all features
  const allFeatures = Array.from(
    new Set(allProducts.flatMap((p) => Object.keys(p.normalized_features || {})))
  );

  //  Group products by manufacturer
  const grouped = allProducts.reduce((acc, p) => {
    if (!acc[p.source]) acc[p.source] = [];
    acc[p.source].push(p);
    return acc;
  }, {});

  //  Filter features based on search
  const filteredFeatures = useMemo(() => {
    let features = allFeatures;

    // Apply search filter
    if (searchTerm.trim()) {
      features = features.filter((f) =>
        f.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply differences filter
    if (showOnlyDifferences) {
      features = features.filter((feature) => {
        const values = Object.entries(grouped).flatMap(([_, prods]) =>
          prods.map((p) => {
            const val = p.normalized_features?.[feature];
            if (Array.isArray(val)) return val.join(", ");
            if (typeof val === "object" && val !== null)
              return JSON.stringify(val);
            return String(val ?? "—");
          })
        );
        return new Set(values).size > 1;
      });
    }

    return features;
  }, [searchTerm, showOnlyDifferences, allFeatures, grouped]);

  const totalProducts = Object.values(grouped).reduce((sum, prods) => sum + prods.length, 0);
  const totalManufacturers = Object.keys(grouped).length;

  return (
    <div className="comparison-container">
      <div className="comparison-header">
        <div className="header-content">
          <h2 className="comparison-title">Comparison Results</h2>
          <div className="stats">
            <span className="stat-badge">
              {totalManufacturers} Manufacturers
            </span>
            <span className="stat-badge stat-separator">•</span>
            <span className="stat-badge">
              {totalProducts} Products
            </span>
            <span className="stat-badge stat-separator">•</span>
            <span className="stat-badge">
              {filteredFeatures.length} Features
            </span>
          </div>
        </div>

        <div className="controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Filter by feature name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button
                className="clear-button"
                onClick={() => setSearchTerm("")}
                title="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showOnlyDifferences}
              onChange={(e) => setShowOnlyDifferences(e.target.checked)}
              className="toggle-checkbox"
            />
            <span className="toggle-text">Show differences only</span>
          </label>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="comparison-table">
          {/* 🔹 Header: manufacturer + models */}
          <thead>
            <tr className="manufacturer-row">
              <th className="feature-header sticky-column">Feature</th>
              {Object.entries(grouped).map(([manufacturer, prods]) => (
                <th
                  key={manufacturer}
                  colSpan={prods.length}
                  className="manufacturer-header"
                >
                  {manufacturer}
                </th>
              ))}
            </tr>
            <tr className="model-row">
              <th className="sticky-column"></th>
              {Object.entries(grouped).flatMap(([manufacturer, prods]) =>
                prods.map((p, idx) => (
                  <th
                    key={`${manufacturer}_${p.product_name || "model"}_${idx}`}
                    className="model-header"
                  >
                    <div className="model-name">
                      {p.product_name || `Model ${idx + 1}`}
                    </div>
                  </th>
                ))
              )}
            </tr>
          </thead>

          {/* 🔹 Feature rows */}
          <tbody>
            {filteredFeatures.length > 0 ? (
              filteredFeatures.map((feature) => (
                <tr key={feature} className="feature-row">
                  <td className="feature-name sticky-column">
                    {feature.replace(/_/g, " ")}
                  </td>

                  {Object.entries(grouped).flatMap(([manufacturer, prods]) =>
                    prods.map((p, idx) => {
                      const val = p.normalized_features?.[feature];
                      let displayValue = "";

                      if (Array.isArray(val)) displayValue = val.join(", ");
                      else if (typeof val === "object" && val !== null)
                        displayValue = Object.entries(val)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join("; ");
                      else displayValue = val ?? "—";

                      const uniqueKey = `${manufacturer}_${p.product_name || "unknown"}_${feature}_${idx}`;

                      let cellClass = "value-cell";
                      if (displayValue === "yes") cellClass += " value-yes";
                      else if (displayValue === "no") cellClass += " value-no";
                      else if (displayValue === "—") cellClass += " value-empty";

                      return (
                        <td key={uniqueKey} className={cellClass} title={displayValue}>
                          <div className="cell-content">{displayValue}</div>
                        </td>
                      );
                    })
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={totalProducts + 1} className="no-results">
                  <div className="no-results-content">
                    <p>No features match the current filter criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
