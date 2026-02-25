import React, { useState } from 'react';
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import '../css/TailorSection.css';

/**
 * IMAGE 4 — Tailor Your CV.
 * Left: vertical list of bordered card-style task buttons, each with:
 *   - Icon (unique per task)
 *   - Bold title + "Optimization feature description goes here." subtitle
 *   - Checkbox on the far right
 *   - Active state = dark filled card (#1e293b text/bg)
 * Right panel:
 *   - Title "Flaw Detection Result" (or current task result name)
 *   - Sub "Analysis based on '{task}' sub-module"
 *   - Text result area (styled box)
 *   - Footer "Selection Tool: {task}"
 */

const TASKS = [
    {
        key: 'spot_flaws',
        label: 'Spot Flaws',
        desc: 'Optimization feature description goes here.',
        icon: (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.4" />
                <path d="M10 6v4M10 13v.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
        ),
        resultTitle: 'Flaw Detection Result',
    },
    {
        key: 'rewrite_impact',
        label: 'Rewrite for Impact',
        desc: 'Optimization feature description goes here.',
        icon: (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M4 16L9 4l5 12M6.5 11h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        resultTitle: 'Impact Rewrite Result',
    },
    {
        key: 'ats_boost',
        label: 'ATS Boost',
        desc: 'Optimization feature description goes here.',
        icon: (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 3l2.5 6H19l-5.5 4 2.1 6.5L10 16l-5.6 3.5 2.1-6.5L1 9h6.5L10 3z" fill="currentColor" fillOpacity="0.8" />
            </svg>
        ),
        resultTitle: 'ATS Boost Result',
    },
    {
        key: 'craft_hook',
        label: 'Craft My Hook',
        desc: 'Optimization feature description goes here.',
        icon: (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3 14l4-4 3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        resultTitle: 'Professional Hook Result',
    },
    {
        key: 'upgrade_experience',
        label: 'Upgrade Experience',
        desc: 'Optimization feature description goes here.',
        icon: (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.4" />
                <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
        ),
        resultTitle: 'Experience Upgrade Result',
    },
    {
        key: 'tailor_role',
        label: 'Tailor for Role',
        desc: 'Optimization feature description goes here.',
        icon: (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="3" y="2" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.4" />
                <path d="M7 6h6M7 9h6M7 12h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
        ),
        resultTitle: 'Role Tailoring Result',
    },
];

const TailorSection = ({
    activeTask,
    results,
    onTaskClick,
    onTailorAll,
    isRunning,
    runningTask,
    selectedTasks,
    onToggleTask,
}) => {
    const activeTaskMeta = TASKS.find(t => t.key === activeTask);
    const activeResult = activeTask ? results[activeTask] : null;

    return (
        <div className="tailor-section">
            <h2 className="tailor-h2">Tailor Your CV</h2>
            <p className="tailor-sub">
                Use the tools below to optimize your resume for the Reaktor role based on our AI gap analysis.
            </p>

            <div className="tailor-layout">
                {/* ── Left sidebar — card list ─────────────────────────── */}
                <div className="tailor-sidebar">
                    {TASKS.map(task => {
                        const isActive = activeTask === task.key;
                        const isDone = !!results[task.key];
                        const isThisRunning = isRunning && runningTask === task.key;

                        return (
                            <button
                                key={task.key}
                                className={`tailor-task-card ${isActive ? 'active' : ''}`}
                                onClick={() => onTaskClick(task.key)}
                                disabled={isRunning && runningTask !== task.key}
                            >
                                <div className={`task-card-icon ${isActive ? 'active' : ''}`}>
                                    {task.icon}
                                </div>
                                <div className="task-card-text">
                                    <div className="task-card-label">{task.label}</div>
                                    <div className="task-card-desc">{task.desc}</div>
                                </div>
                                <div className="task-card-check">
                                    {isThisRunning ? (
                                        <span className={`spinner-dark sm ${isActive ? 'light' : ''}`} />
                                    ) : (
                                        <input
                                            type="checkbox"
                                            checked={!!selectedTasks[task.key]}
                                            onChange={(e) => { e.stopPropagation(); onToggleTask(task.key); }}
                                            onClick={e => e.stopPropagation()}
                                            disabled={!isDone}
                                        />
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* ── Right panel — result ─────────────────────────────── */}
                <div className="tailor-panel">
                    {!activeTask ? (
                        <div className="tailor-panel-empty">
                            <button
                                className="btn-tailor-all"
                                onClick={onTailorAll}
                                disabled={isRunning}
                            >
                                {isRunning
                                    ? <><span className="spinner" /> Running all tasks…</>
                                    : 'Tailor CV — Run All Tasks'}
                            </button>
                            <p>Or click an individual task on the left to run it.</p>
                        </div>
                    ) : (
                        <>
                            <div className="tailor-panel-header">
                                <div className="tailor-panel-header-icon">
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                        <circle cx="9" cy="9" r="8" stroke="#374151" strokeWidth="1.3" />
                                        <path d="M9 5v4M9 12v.5" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="tailor-panel-title">{activeTaskMeta?.resultTitle || 'Result'}</div>
                                    <div className="tailor-panel-sub">
                                        Analysis based on "{activeTaskMeta?.label}" sub-module
                                    </div>
                                </div>
                            </div>

                            <div className="tailor-panel-body">
                                {isRunning && runningTask === activeTask ? (
                                    <div className="tailor-result-box loading">
                                        <span className="spinner-dark" />
                                        <span>Scanning for structural inconsistencies and keyword density issues...</span>
                                    </div>
                                ) : activeResult ? (
                                    <div className="tailor-result-box">
                                        <div className="tailor-result-text">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                rehypePlugins={[rehypeHighlight]}
                                            >
                                                {activeResult}
                                            </ReactMarkdown>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="tailor-result-box empty">
                                        Scanning for structural inconsistencies and keyword density issues...
                                    </div>
                                )}
                            </div>

                            <div className="tailor-panel-footer">
                                Selection Tool: {activeTaskMeta?.label}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Tailor All button below (always accessible) */}
            {activeTask && (
                <div className="tailor-actions">
                    <button
                        className="btn-tailor-all"
                        onClick={onTailorAll}
                        disabled={isRunning}
                    >
                        {isRunning
                            ? <><span className="spinner" /> Running…</>
                            : '⚡ Tailor CV — Run All Tasks'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default TailorSection;
