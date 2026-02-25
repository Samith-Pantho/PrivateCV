import React, { useRef, useState } from 'react';
import '../css/UploadSection.css';

/**
 * IMAGE 2 — Upload Resume section (LEFT panel).
 * Just the file drop zone + Apply Changes button.
 * No JD textarea here — that moved to the Job Details section.
 */
const UploadSection = ({ onUpload, onApply, loading, fileName }) => {
    const fileRef = useRef(null);
    const [dragging, setDragging] = useState(false);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) onUpload({ target: { files: [file] } });
    };

    return (
        <div className="upload-card">
            <div className="upload-card-title">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <rect x="2" y="1" width="11" height="14" rx="2" stroke="#374151" strokeWidth="1.4" />
                    <path d="M5 5h7M5 8h7M5 11h4" stroke="#374151" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                Upload Resume
            </div>
            <p className="upload-card-sub">Select your current CV to begin analysis</p>

            <div
                className={`drop-zone ${dragging ? 'dragging' : ''} ${fileName ? 'has-file' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
            >
                <input ref={fileRef} type="file" accept=".pdf,.docx" hidden onChange={onUpload} />
                <div className="drop-zone-icon">
                    {/* Lightning/upload bolt as in image 2 */}
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <circle cx="14" cy="14" r="13" fill="#f3f4f6" />
                        <path d="M15 7l-5 8h5l-2 6 7-9h-5l2-5z" fill="#374151" />
                    </svg>
                </div>
                <div className="drop-zone-text">
                    <span className="drop-zone-main">
                        {fileName ? fileName : 'Click to update or drag & drop'}
                    </span>
                    {!fileName && (
                        <span className="drop-zone-hint">CV.pdf</span>
                    )}
                </div>
            </div>

            <button
                className="btn-apply"
                onClick={onApply}
                disabled={loading || !fileName}
            >
                {loading ? <span className="spinner" /> : (
                    <>
                        Apply Changes
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="white" strokeWidth="1.4" />
                            <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </>
                )}
            </button>
        </div>
    );
};

export default UploadSection;
