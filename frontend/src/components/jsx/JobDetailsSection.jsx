import React from 'react';
import '../css/JobDetailsSection.css';

/**
 * IMAGE 3 — Job Details (LEFT panel).
 * Per user instruction: AI Model dropdown is FIRST (above JD textarea).
 * Then JD textarea, then Check Similarity button at the bottom.
 */
const JobDetailsSection = ({
    jd, setJd,
    models, selectedModel, setSelectedModel,
    additionalInfo, setAdditionalInfo,
    onScreen, loading, fileName,
}) => (
    <div className="job-details-card">
        <div className="job-details-title">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="8" stroke="#374151" strokeWidth="1.4" />
                <circle cx="9" cy="9" r="3.5" stroke="#374151" strokeWidth="1.4" />
                <path d="M9 1v2M9 15v2M1 9h2M15 9h2" stroke="#374151" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            Job Details
        </div>
        <p className="job-details-sub">Paste the target job description below</p>

        {/* AI Model — FIRST per user's requirement */}
        <div className="model-select-row">
            <label className="model-select-label">Select AI Model:</label>
            <select
                className="model-select"
                value={selectedModel}
                onChange={e => setSelectedModel(e.target.value)}
            >
                {models.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                ))}
            </select>
        </div>

        {/* JD Textarea */}
        <textarea
            className="jd-textarea"
            rows={8}
            placeholder="Looking for a Senior Platform Engineer at Reaktor. Your job is to design, build and maintain complex cloud infrastructures..."
            value={jd}
            onChange={e => setJd(e.target.value)}
        />

        {/* Additional Info (optional) */}
        <textarea
            className="jd-textarea additional-info"
            rows={2}
            placeholder="Additional instructions (optional)..."
            value={additionalInfo}
            onChange={e => setAdditionalInfo(e.target.value)}
        />

        {/* Check Similarity button */}
        <button
            className="btn-check-similarity"
            onClick={onScreen}
            disabled={loading || !jd || !fileName}
        >
            {loading ? <span className="spinner" /> : (
                <>
                    Check Similarity
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </>
            )}
        </button>
    </div>
);

export default JobDetailsSection;
