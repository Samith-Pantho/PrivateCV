import React from 'react';
import '../css/PreviewSection.css';

/**
 * IMAGE 2 — CV Content Preview (RIGHT panel).
 * Has "Extracted PDF Text" pill tag top-right.
 * Line-numbered monospace textarea.
 * Words/Chars footer.
 */
const PreviewSection = ({ text, setText, onSave, loading }) => {
    const lines = text ? text.split('\n') : [];
    const wordCount = text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const charCount = text ? text.length : 0;

    return (
        <div className="preview-panel">
            <div className="preview-panel-header">
                <div className="preview-panel-title">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <rect x="2" y="1" width="10" height="13" rx="1.5" stroke="#374151" strokeWidth="1.3" />
                        <path d="M4 5h6M4 7.5h6M4 10h4" stroke="#374151" strokeWidth="1.1" strokeLinecap="round" />
                    </svg>
                    CV Content Preview
                </div>
                <button className="btn-extracted-tag" onClick={onSave} disabled={loading || !text}>
                    {loading ? <span className="spinner-dark sm" /> : 'Extracted PDF Text'}
                </button>
            </div>

            {!text ? (
                <div className="preview-empty">
                    <div className="preview-line-gutter">
                        {Array.from({ length: 15 }, (_, i) => (
                            <div key={i} className="preview-line-num">{i + 1}</div>
                        ))}
                    </div>
                    <div className="preview-empty-area" />
                </div>
            ) : (
                <div className="preview-body">
                    <div className="preview-line-gutter">
                        {lines.map((_, i) => (
                            <div key={i} className="preview-line-num">{i + 1}</div>
                        ))}
                    </div>
                    <textarea
                        className="preview-textarea"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        spellCheck={false}
                    />
                </div>
            )}

            <div className="preview-panel-footer">
                <span>Words: {wordCount} | Characters: {charCount.toLocaleString()}</span>
            </div>
        </div>
    );
};

export default PreviewSection;
