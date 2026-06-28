"use client";

import { useState } from "react";
import axios from "axios";

export default function Home() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
  if (!file || !jd.trim()) {
    alert("Please upload a resume and enter a Job Description.");
    return;
  }

  try {
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("jd", jd);

    console.log("Sending request to backend...");

    const res = await axios.post(
      "http://127.0.0.1:8000/match",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("Backend Response:", res.data);

    setResult(res.data);
  } catch (err) {
    console.error("AXIOS ERROR:", err);

    if (err.response) {
      console.log("Status:", err.response.status);
      console.log("Data:", err.response.data);
      alert(`Backend Error: ${JSON.stringify(err.response.data)}`);
    } else if (err.request) {
      console.log("No response received");
      alert("Backend is not responding.");
    } else {
      console.log(err.message);
      alert(err.message);
    }
  } finally {
    setLoading(false);
  }
};
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px 20px",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "720px",
          background: "#ffffff",
          borderRadius: "24px",
          padding: "40px",
          boxShadow: "0 20px 40px -15px rgba(15, 23, 42, 0.08)",
        }}
      >
        <header style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1
            style={{
              fontSize: "2.25rem",
              fontWeight: "800",
              color: "#0f172a",
              letterSpacing: "-0.025em",
              marginBottom: "12px",
            }}
          >
            Resume Matcher
          </h1>
          <p
            style={{
              fontSize: "1rem",
              color: "#64748b",
              lineHeight: "1.5",
            }}
          >
            Optimize your application by comparing your resume directly against the job requirements.
          </p>
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#334155",
                marginBottom: "8px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Resume (PDF)
            </label>
            <div
              style={{
                position: "relative",
                border: "2px dashed #cbd5e1",
                borderRadius: "12px",
                padding: "20px",
                textAlign: "center",
                backgroundColor: file ? "#f8fafc" : "transparent",
                transition: "all 0.2s ease",
              }}
            >
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  opacity: 0,
                  cursor: "pointer",
                }}
              />
              <span style={{ fontSize: "0.95rem", color: file ? "#0f172a" : "#64748b", fontWeight: file ? "500" : "400" }}>
                {file ? `📄 ${file.name}` : "Drag and drop or click to upload PDF"}
              </span>
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#334155",
                marginBottom: "8px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Job Description
            </label>
            <textarea
              rows={8}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the target job description requirements here..."
              style={{
                width: "100%",
                padding: "16px",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                fontSize: "0.95rem",
                lineHeight: "1.5",
                color: "#0f172a",
                resize: "vertical",
                outline: "none",
                boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
                fontFamily: "inherit",
              }}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%",
              padding: "16px",
              border: "none",
              borderRadius: "12px",
              background: loading ? "#64748b" : "#2563eb",
              color: "#ffffff",
              fontWeight: "600",
              fontSize: "1rem",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
              transition: "transform 0.1s ease, background-color 0.2s ease",
            }}
          >
            {loading ? "Analyzing Alignment..." : "Analyze Match Score"}
          </button>
        </div>
        {result && (
  <div
    style={{
      marginTop: "40px",
      borderTop: "1px solid #e2e8f0",
      paddingTop: "32px",
    }}
  >
    <h2
      style={{
        textAlign: "center",
        color: "#0f172a",
        marginBottom: "25px",
      }}
    >
      Analysis Result
    </h2>

    {/* Score Card */}
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        padding: "24px",
        marginBottom: "30px",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontSize: "3rem",
          fontWeight: "800",
          color: "#2563eb",
        }}
      >
        {result.match_score}%
      </div>

      <p
        style={{
          textAlign: "center",
          color: "#64748b",
          marginBottom: "15px",
        }}
      >
        Semantic Match Score
      </p>

      {/* Progress Bar */}
      <div
        style={{
          width: "100%",
          height: "14px",
          background: "#e2e8f0",
          borderRadius: "999px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${result.match_score}%`,
            height: "100%",
            background: "#2563eb",
            transition: "0.5s",
          }}
        />
      </div>

      <p
        style={{
          textAlign: "center",
          marginTop: "15px",
          fontWeight: "600",
          color: "#334155",
        }}
      >
        {result.match_score >= 80
          ? "Excellent Match 🎯"
          : result.match_score >= 60
          ? "Good Match 👍"
          : result.match_score >= 40
          ? "Moderate Match ⚡"
          : "Low Match ❌"}
      </p>
    </div>

    {/* Keywords Section */}
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
      }}
    >
    </div>
  </div>
)}
 </div>
    </main>
  );
}