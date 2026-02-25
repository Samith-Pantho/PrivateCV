import React from 'react';
import '../css/ResultSection.css';

const ResultSection = ({ result }) => {
    if (!result) return null;

    const {
        match_score = 0,
        mandatory_score = 0,
        preferred_score = 0,
        experience_score = 0,
        domain_score = 0,
        analysis = '',
        strengths = [],
        weaknesses = [],
        gaps = []
    } = result;

    return (
        <div className="result-panel">
            {/* Top row: title + main score circle */}
            <div className="result-top-row">
                <h2 className="result-match-title">Match Score</h2>
                <div className="score-circle main">
                    <span className="score-circle-value">{match_score}%</span>
                </div>
            </div>

            {/* Four smaller score circles */}
            <div className="score-grid">
                <div className="score-item">
                    <div className="score-circle small">
                        <span className="score-circle-value small">{mandatory_score}%</span>
                    </div>
                    <span className="score-label">Mandatory</span>
                </div>
                <div className="score-item">
                    <div className="score-circle small">
                        <span className="score-circle-value small">{preferred_score}%</span>
                    </div>
                    <span className="score-label">Preferred</span>
                </div>
                <div className="score-item">
                    <div className="score-circle small">
                        <span className="score-circle-value small">{experience_score}%</span>
                    </div>
                    <span className="score-label">Experience</span>
                </div>
                <div className="score-item">
                    <div className="score-circle small">
                        <span className="score-circle-value small">{domain_score}%</span>
                    </div>
                    <span className="score-label">Domain</span>
                </div>
            </div>

            {/* Analysis quote */}
            {analysis && (
                <blockquote className="result-quote">
                    "{analysis}"
                </blockquote>
            )}

            {/* Strong Skill Matches */}
            {strengths.length > 0 && (
                <div className="result-skill-section">
                    <div className="result-skill-header">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="#16a34a" strokeWidth="1.3" />
                            <path d="M4.5 8l2.5 2.5 4-4" stroke="#16a34a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>STRONG SKILL MATCHES</span>
                    </div>
                    <div className="result-skill-divider" />
                    <div className="result-skill-list">
                        {strengths.map((s, i) => (
                            <div key={i} className="result-skill-item">
                                <div className="result-skill-name">{s}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Missing Requirements (Weaknesses) */}
            {weaknesses.length > 0 && (
                <div className="result-skill-section" style={{ marginTop: 20 }}>
                    <div className="result-skill-header missing">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="#dc2626" strokeWidth="1.3" />
                            <path d="M5 5l6 6M11 5l-6 6" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round" />
                        </svg>
                        <span>MISSING REQUIREMENTS</span>
                    </div>
                    <div className="result-skill-divider" />
                    <div className="result-skill-list">
                        {weaknesses.map((w, i) => (
                            <div key={i} className="result-skill-item">
                                <div className="result-skill-name">{w}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Gap Analysis */}
            {gaps.length > 0 && (
                <div className="result-skill-section" style={{ marginTop: 20 }}>
                    <div className="result-skill-header missing" style={{ color: '#f97316' }}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="#f97316" strokeWidth="1.3" />
                            <path d="M8 4v5M8 11v.5" stroke="#f97316" strokeWidth="1.4" strokeLinecap="round" />
                        </svg>
                        <span>GAP ANALYSIS</span>
                    </div>
                    <div className="result-skill-divider" />
                    <div className="result-skill-list">
                        {gaps.map((gap, i) => (
                            <div key={i} className="result-skill-item">
                                <div className="result-skill-name">{gap.skill || gap.title || 'Skill gap'}</div>
                                <div className="result-skill-desc">
                                    {gap.description || gap.message || 'Consider adding this to strengthen your application'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResultSection;