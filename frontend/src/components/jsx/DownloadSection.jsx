import React, { useState } from 'react';
import { generatePdf } from '../../services/api';
import '../css/DownloadSection.css';

const DownloadSection = ({ cvText, fileName }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [showPdfModal, setShowPdfModal] = useState(false);

    const handleGeneratePdf = async () => {
        if (!fileName) {
            alert('No CV content available. Please upload and process a CV first.');
            return;
        }

        setIsGenerating(true);
        try {
            const res = await generatePdf(fileName);

            const blob = new Blob([res.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);

            setPdfUrl(url);
            setShowPdfModal(true);
        } catch (error) {
            console.error('Failed to generate PDF:', error);
            alert('An error occurred while generating the PDF.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="download-section">
            <div className="download-box">
                <div className="download-icon">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="#0f172a" strokeWidth="2" fill="none" />
                        <polyline points="7 10 12 15 17 10" stroke="#0f172a" strokeWidth="2" fill="none" />
                        <line x1="12" y1="15" x2="12" y2="3" stroke="#0f172a" strokeWidth="2" fill="none" />
                    </svg>
                </div>
                <h3 className="download-title">Download CV</h3>
                <p className="download-desc">
                    Generate a perfectly formatted PDF version of your tailored CV.
                </p>

                <div className="download-controls" style={{ justifyContent: 'center' }}>
                    <button
                        className="btn-generate-pdf"
                        onClick={handleGeneratePdf}
                        disabled={isGenerating || !fileName}
                    >
                        {isGenerating ? (
                            <><span className="spinner" /> Generating...</>
                        ) : 'Generate PDF'}
                    </button>
                </div>
            </div>

            {/* Generated PDF Modal */}
            {showPdfModal && pdfUrl && (
                <div className="pdf-modal-overlay">
                    <div className="pdf-modal-content">
                        <div className="pdf-modal-header">
                            <h3>Generated CV PDF</h3>
                            <button className="btn-close-modal" onClick={() => setShowPdfModal(false)}>✕</button>
                        </div>
                        <div className="pdf-modal-body">
                            <iframe
                                src={pdfUrl}
                                title="Generated PDF"
                                className="pdf-iframe"
                            />
                        </div>
                        <div className="pdf-modal-footer">
                            <a
                                href={pdfUrl}
                                download={`${fileName}_Tailored.pdf`}
                                className="btn-download-final"
                            >
                                Download PDF
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DownloadSection;
