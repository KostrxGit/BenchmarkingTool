import React, { useRef, useState } from "react";

export default function PdfUpload({ label, multiple = false, onUploaded }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState([]);

  async function handleFiles(files) {
    setLoading(true);
    setResults([]);
    setProgress("Wysyłanie plików...");

    const fd = new FormData();
    for (const file of files) {
      fd.append("files", file);
    }

    try {
      const res = await fetch("http://localhost:4000/api/files/upload", {
        method: "POST",
        body: fd,
      });

      const json = await res.json();

      if (!json.ok) {
        alert("Błąd: " + json.error);
        return;
      }

      setProgress("Analiza zakończona ✅");
      setResults(json.results || []);

      // jeśli masz callback do dalszego przetwarzania:
      if (onUploaded) onUploaded(json.results);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Błąd połączenia z API");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginBottom: 12, padding: 10, border: "1px solid #ccc", borderRadius: 8 }}>
      <div style={{ marginBottom: 6, fontWeight: "bold" }}>{label}</div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files)}
        disabled={loading}
      />

      {loading && <p style={{ color: "gray" }}>{progress}</p>}

      {results.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <h4>📄 RESULTS: FILE UPLOAEDED</h4>
          {/* {results.map((r, i) => (
            <div key={i} style={{ borderTop: "1px solid #eee", paddingTop: 6 }}>
              <strong>{r.file}</strong>
              <pre style={{ fontSize: 12, background: "#f6f6f6", padding: 8, borderRadius: 4 }}>
                {JSON.stringify(JSON.parse(r.raw), null, 2)}
              </pre>
            </div>
          ))} */}
        </div>
      )}
    </div>
  );
}
