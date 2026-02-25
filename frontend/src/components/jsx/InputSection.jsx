import React, { useRef, useState } from 'react';
import '../css/InputSection.css';

const InputSection = ({
    jd, setJd,
    models, selectedModel, setSelectedModel,
    additionalInfo, setAdditionalInfo,
    onUpload, onScreen, loading, fileName
}) => {
    const fileRef = useRef(null);
    const [dragging, setDragging] = useState(false);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) onUpload({ target: { files: [file] } });
    };

    return (
        <div className="input-section">
            <div className="section-label">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="#64748b" strokeWidth="1.5" />
                    <path d="M7 4v3l2 2" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Input Details
            </div>
            <p className="section-sublabel">Upload your target role and current CV</p>

            {/* JD */}
            <label className="field-label">JOB DESCRIPTION</label>
            <textarea
                className="textarea"
                rows={7}
                placeholder="Looking for a Senior Platform Engineer..."
                value={jd}
                onChange={e => setJd(e.target.value)}
            />

            {/* Model selector (inline, compact) */}
            <div className="field-row">
                <label className="field-label">AI MODEL</label>
                <select className="select-compact" value={selectedModel} onChange={e => setSelectedModel(e.target.value)}>
                    {models.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
            </div>

            {/* File Drop */}
            <label className="field-label">RESUME (PDF/DOCX)</label>
            <div
                className={`drop-zone ${dragging ? 'dragging' : ''} ${fileName ? 'has-file' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
            >
                <input ref={fileRef} type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={onUpload} />
                <div className="drop-icon">
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <rect width="28" height="28" rx="8" fill="#f1f5f9" />
                        <path d="M14 9v8M10 13l4-4 4 4" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M9 19h10" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                </div>
                {fileName
                    ? <span className="drop-filename">{fileName}</span>
                    : <>
                        <span className="drop-text">Click to upload or drag &amp; drop</span>
                        <span className="drop-subtext">{fileName || 'CV_XYZ.pdf'}</span>
                    </>
                }
            </div>

            {/* Additional Info */}
            <label className="field-label">ADDITIONAL INSTRUCTIONS (OPTIONAL)</label>
            <textarea
                className="textarea textarea-sm"
                rows={3}
                placeholder="e.g. Mention my Python experience or skip education..."
                value={additionalInfo}
                onChange={e => setAdditionalInfo(e.target.value)}
            />

            <button
                className="btn-primary"
                onClick={onScreen}
                disabled={loading || !jd || !fileName}
            >
                {loading
                    ? <span className="spinner" />
                    : <>
                        Check Similarity
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </>
                }
            </button>

            {/* Pro Tip */}
            <div className="pro-tip">
                <span className="pro-tip-badge">Pro Tip</span>
                <p>Including specific metrics in your job description paste for a more accurate Gap Analysis. Mention team sizes, budgets, or performance percentages.</p>
            </div>
        </div>
    );
};

export default InputSection;
