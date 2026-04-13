import React, { useState } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setFileName(selectedFile?.name || null);
    setError(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove("drag-over");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-over");
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setFileName(droppedFile.name);
      setError(null);
    }
  };

  const analyzeResume = async () => {
    if (!file) {
      setError("Please upload a resume");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("https://ai-resume-analyzer-backend-ls0f.onrender.com/api/resume/analyze", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error("Failed to analyze resume");
      }

      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure backend is running.");
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "excellent";
    if (score >= 60) return "good";
    if (score >= 40) return "fair";
    return "poor";
  };

  const resetAnalysis = () => {
    setFile(null);
    setFileName(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="app-wrapper">
      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <h1 className="header-title">
              <span className="icon">📄</span> AI Resume Analyzer
            </h1>
            <p className="header-subtitle">Get AI-powered insights on your resume's ATS compatibility</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container main-content">
        {!analysis ? (
          <>
            {/* Upload Section */}
            <div className="upload-section">
              <div
                className="upload-area"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="upload-content">
                  <div className="upload-icon">📁</div>
                  <h2>Upload Your Resume</h2>
                  <p className="upload-subtitle">Drop your PDF or DOC file here</p>
                  <label className="upload-label">
                    <input
                      type="file"
                      className="file-input"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.txt"
                    />
                    <span className="browse-btn">Browse Files</span>
                  </label>
                  {fileName && <p className="file-selected">✓ {fileName}</p>}
                </div>
              </div>

              {error && (
                <div className="error-message">
                  <span className="error-icon">⚠️</span> {error}
                </div>
              )}

              <button
                className="analyze-btn"
                onClick={analyzeResume}
                disabled={!file || loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span> Analyzing...
                  </>
                ) : (
                  "Analyze Resume"
                )}
              </button>
            </div>

            {/* Info Cards */}
            <div className="info-cards">
              <div className="info-card">
                <div className="info-icon">⚡</div>
                <h3>Fast Analysis</h3>
                <p>Get instant insights about your resume</p>
              </div>
              <div className="info-card">
                <div className="info-icon">🎯</div>
                <h3>ATS Optimized</h3>
                <p>Check compatibility with job portals</p>
              </div>
              <div className="info-card">
                <div className="info-icon">🔧</div>
                <h3>Skill Matching</h3>
                <p>Discover matched and missing skills</p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Results Section */}
            <div className="results-section">
              <div className="results-header">
                <h2>Analysis Results</h2>
                <button className="reset-btn" onClick={resetAnalysis}>
                  ← Analyze Another
                </button>
              </div>

              {/* ATS Score Card */}
              <div className="result-card">
                <div className="card-header">
                  <h3>ATS Score</h3>
                  <span className={`score-badge ${getScoreColor(analysis.atsScore)}`}>
                    {analysis.atsScore}%
                  </span>
                </div>
                <div className="progress-container">
                  <div className="progress-bar-background">
                    <div
                      className={`progress-bar ${getScoreColor(analysis.atsScore)}`}
                      style={{ width: `${analysis.atsScore}%` }}
                    ></div>
                  </div>
                  <p className="score-text">
                    {analysis.atsScore >= 80
                      ? "Excellent! Your resume is ATS-friendly"
                      : analysis.atsScore >= 60
                      ? "Good! Your resume performs well"
                      : analysis.atsScore >= 40
                      ? "Fair. Consider improvements below"
                      : "Poor. Significant improvements needed"}
                  </p>
                </div>
              </div>

              {/* Matched Skills */}
              <div className="result-card">
                <div className="card-header">
                  <h3>✓ Matched Skills</h3>
                  <span className="skill-count">{analysis.matchedSkills?.length || 0}</span>
                </div>
                <div className="skills-container">
                  {analysis.matchedSkills?.length > 0 ? (
                    analysis.matchedSkills.map((skill, index) => (
                      <span key={index} className="badge badge-success">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="no-skills">No matched skills found</p>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="result-card">
                <div className="card-header">
                  <h3>✗ Missing Skills</h3>
                  <span className="skill-count">{analysis.missingSkills?.length || 0}</span>
                </div>
                <div className="skills-container">
                  {analysis.missingSkills?.length > 0 ? (
                    analysis.missingSkills.map((skill, index) => (
                      <span key={index} className="badge badge-danger">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="no-skills">Great! No critical skills missing</p>
                  )}
                </div>
              </div>

              {/* Recommendations */}
              <div className="result-card recommendation-card">
                <h3>💡 Recommendations</h3>
                <ul className="recommendations-list">
                  <li>Include more of the missing skills in your resume if applicable</li>
                  <li>Use keywords from job descriptions you're targeting</li>
                  <li>Format your resume to be ATS-friendly</li>
                  <li>Ensure proper spacing and avoid tables or graphics</li>
                  <li>Use standard section headers (Experience, Education, Skills)</li>
                </ul>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>&copy; 2024 AI Resume Analyzer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;