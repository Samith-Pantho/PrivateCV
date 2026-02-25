// FineTunePanel.jsx
import React, { useState, useEffect } from 'react';
import '../css/FineTunePanel.css';

const FineTunePanel = ({ onFineTune, loading, resultText, disabled, onSave, setExtractedText }) => {
    const [editableText, setEditableText] = useState(resultText || '');

    useEffect(() => {
        setEditableText(resultText || '');
    }, [resultText]);

    const handleApply = async () => {
        try {
            if (setExtractedText) {
                setExtractedText(editableText);
            }
            if (onSave) {
                await onSave(editableText); // Assuming onSave is async and handles the API call
            }
        } catch (error) {
            console.error('Failed to apply updates:', error);
        }
    };

    const formatDisplayText = (text) => {
        if (!text) return '';

        // Removed formatDisplayText as we are using a textarea
    };

    return (
        <div className="fine-tune-panel">
            <div className="fine-tune-box">
                <div className="fine-tune-icon">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                        <path d="M16 4l3.5 9H29l-7.5 5.5 2.8 9L16 23l-8.3 4.5L10.5 18.5 3 13h9.5L16 4z" fill="#0f172a" />
                    </svg>
                </div>
                <h3 className="fine-tune-title">Update your CV</h3>
                <p className="fine-tune-desc">
                    {disabled
                        ? 'Run one or more tailoring tasks first, then click below to apply all recommendations and fine-tune your CV.'
                        : 'Apply all tailoring recommendations to your CV in a single pass. The updated CV will be saved automatically.'}
                </p>
                <button
                    className="btn-fine-tune"
                    onClick={onFineTune}
                    disabled={loading || disabled}
                    title={disabled ? 'Run tailoring tasks first' : undefined}
                >
                    {loading
                        ? <><span className="spinner" /> Processing…</>
                        : 'Apply All & Update CV'
                    }
                </button>
                {disabled && (
                    <p className="fine-tune-hint">Complete at least one tailoring task to enable this.</p>
                )}
            </div>

            {resultText && (
                <div className="fine-tune-result">
                    <div className="fine-tune-result-header">
                        <div className="fine-tune-result-label">CV Preview (Editable)</div>
                        <div className="fine-tune-download-options">
                            <button
                                className="btn-download"
                                onClick={handleApply}
                                disabled={loading || !editableText}
                                aria-label="Apply Updates"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                                    <polyline points="17 21 17 13 7 13 7 21" />
                                    <polyline points="7 3 7 8 15 8" />
                                </svg>
                                Apply Updates
                            </button>
                        </div>
                    </div>
                    <div className="fine-tune-result-preview">
                        <textarea
                            className="fine-tune-editable-area"
                            value={editableText}
                            onChange={(e) => setEditableText(e.target.value)}
                            spellCheck="false"
                            style={{
                                width: '100%',
                                minHeight: '400px',
                                padding: '16px',
                                fontFamily: 'Menlo, Monaco, Courier New, monospace',
                                fontSize: '14px',
                                border: 'none',
                                resize: 'vertical',
                                outline: 'none',
                                background: '#f8fafc',
                                color: '#0f172a',
                                lineHeight: '1.5'
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default FineTunePanel;