// App.jsx
import React, { useState, useEffect } from 'react';
import { fetchModels, uploadCv, updateExtractedText, screenCv, tailorCv, fineTuneCv } from './services/api';
import './App.css';

import Header from './components/jsx/Header';
import UploadSection from './components/jsx/UploadSection';
import JobDetailsSection from './components/jsx/JobDetailsSection';
import PreviewSection from './components/jsx/PreviewSection';
import ResultSection from './components/jsx/ResultSection';
import TailorSection from './components/jsx/TailorSection';
import FineTunePanel from './components/jsx/FineTunePanel';
import DownloadSection from './components/jsx/DownloadSection';
import Footer from './components/jsx/Footer';


// Sequential subtasks — must match backend PROMPTS keys
const TASK_KEYS = [
  'spot_flaws',
  'rewrite_impact',
  'ats_boost',
  'craft_hook',
  'upgrade_experience',
  'tailor_role',
];

function App() {
  // ── Input ────────────────────────────────────────────────────────────────
  const [jd, setJd] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [models, setModels] = useState([{ label: 'Llama 3.1: 8B', value: 'llama3.1' }]);
  const [selectedModel, setSelectedModel] = useState('llama3.1');
  const [fileName, setFileName] = useState('CV_XYZ.pdf');
  const [extractedText, setExtractedText] = useState('');

  // ── Results ───────────────────────────────────────────────────────────────
  const [screeningResult, setScreeningResult] = useState(null);
  const [tailorResults, setTailorResults] = useState({});
  const [selectedTailorTasks, setSelectedTailorTasks] = useState({});
  const [activeTailorTask, setActiveTailorTask] = useState('spot_flaws');

  // ── Loading / status ─────────────────────────────────────────────────────
  const [uploading, setUploading] = useState(false);
  const [screening, setScreening] = useState(false);
  const [isTailoring, setIsTailoring] = useState(false);
  const [runningTask, setRunningTask] = useState('');
  const [fineTuning, setFineTuning] = useState(false);
  const [savingText, setSavingText] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '', type: 'info' });

  // ── Collapsible sections ─────────────────────────────────────────────────
  const [openSection, setOpenSection] = useState('section1'); // 'section1', 'section2', 'section3', 'section4'

  const loading = uploading || screening || fineTuning || savingText;

  const showToast = (msg, type = 'info') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast(t => ({ ...t, show: false })), 4000);
  };

  // ── Load models on mount ─────────────────────────────────────────────────
  useEffect(() => {
    fetchModels()
      .then(res => {
        if (res.data?.length > 0) {
          setModels(res.data);
          setSelectedModel(res.data[0].value);
        }
      })
      .catch(() => showToast('Could not load models — using default.', 'warning'));
  }, []);

  // ── CV Upload ────────────────────────────────────────────────────────────
  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await uploadCv(fd);
      setFileName(res.data.file_name);
      setExtractedText(res.data.extracted_text);
      showToast('CV uploaded and extracted!', 'success');
    } catch {
      showToast('Failed to upload CV.', 'error');
    } finally {
      setUploading(false);
    }
  };

  // ── Save edited text ─────────────────────────────────────────────────────
  const handleSaveText = async () => {
    if (!fileName) return;
    setSavingText(true);
    try {
      await updateExtractedText({
        file_name: fileName,
        updated_text: extractedText,
      });
      showToast('Changes saved!', 'success');
    } catch {
      showToast('Failed to save changes.', 'error');
    } finally {
      setSavingText(false);
    }
  };

  // ── Apply Changes (Upload Section button) ────────────────────────────────
  const handleApplyChanges = () => {
    handleSaveText();
  };

  // ── Screen (similarity check) ────────────────────────────────────────────
  const handleScreen = async () => {
    if (!jd || !fileName) return;
    setScreening(true);
    setScreeningResult(null);
    try {
      const res = await screenCv({
        job_details: jd,
        additional_info: additionalInfo || undefined,
        file_name: fileName,
        model: selectedModel,
      });
      setScreeningResult(res.data);
      showToast('Screening complete!', 'success');
    } catch {
      showToast('Screening failed.', 'error');
    } finally {
      setScreening(false);
    }
  };

  // ── Single tailor task ─────────────────────────────────────────
  const handleTailorTask = async (taskKey) => {
    setActiveTailorTask(taskKey);

    if (tailorResults[taskKey]) return;

    if (!fileName) {
      showToast('Please upload a CV first.', 'warning');
      return;
    }

    setRunningTask(taskKey);
    try {
      const res = await tailorCv({
        task_type: taskKey,
        job_details: jd || '',
        file_name: fileName,
        model: selectedModel,
      });
      setTailorResults(prev => ({ ...prev, [taskKey]: res.data.result }));
      setSelectedTailorTasks(prev => ({ ...prev, [taskKey]: true }));
    } catch {
      showToast(`Task failed: ${taskKey}`, 'error');
    } finally {
      setRunningTask('');
    }
  };

  // ── Run all tailor tasks sequentially ─────────────────────────────────────
  const handleTailorAll = async () => {
    if (!fileName) {
      showToast('Please upload a CV first.', 'warning');
      return;
    }

    setIsTailoring(true);
    for (const taskKey of TASK_KEYS) {
      setActiveTailorTask(taskKey);
      setRunningTask(taskKey);

      if (!tailorResults[taskKey]) {
        try {
          const res = await tailorCv({
            task_type: taskKey,
            job_details: jd || '',
            file_name: fileName,
            model: selectedModel,
          });
          setTailorResults(prev => ({ ...prev, [taskKey]: res.data.result }));
          setSelectedTailorTasks(prev => ({ ...prev, [taskKey]: true }));
        } catch {
          showToast(`Task failed: ${taskKey}`, 'error');
        }
      }
      setRunningTask('');
    }

    setIsTailoring(false);
    showToast('All tailoring tasks complete!', 'success');
  };

  // ── Fine-tune CV ──────────────────────────────────────────────────────────
  const handleFineTune = async () => {
    const selectedRecommendations = Object.keys(tailorResults)
      .filter(key => selectedTailorTasks[key])
      .reduce((obj, key) => {
        obj[key] = tailorResults[key];
        return obj;
      }, {});

    if (!Object.keys(selectedRecommendations).length) {
      showToast('Select at least one tailoring result to fine-tune.', 'warning');
      return;
    }
    setFineTuning(true);
    try {
      const res = await fineTuneCv({
        selected_recomandations: selectedRecommendations,
        file_name: fileName,
        job_details: jd || '',
        model: selectedModel,
      });
      setExtractedText(res.data.updated_text);
      showToast('CV fine-tuned and updated!', 'success');
    } catch {
      showToast('Fine-tuning failed.', 'error');
    } finally {
      setFineTuning(false);
    }
  };

  const hasTailorResults = Object.keys(tailorResults).length > 0;

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <>
      <Header />

      <main className="app-main">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="hero">
          <h1 className="hero-title">
            Land your dream role with{' '}
            <span className="hero-italic">perfectly tailored</span> resumes.
          </h1>
          <p className="hero-subtitle">
            Our AI analysis compares your experience against job requirements to
            highlight strengths, bridge gaps, and optimize your application for
            maximum impact.
          </p>
        </section>

        {/* ── Collapsible Section 1: Upload Resume + CV Preview ───────────────── */}
        <div className="collapsible-section">
          <div
            className="section-header"
            onClick={() => toggleSection('section1')}
          >
            <h2 className="section-title">1. Upload & Preview Resume</h2>
            <span className="section-toggle">{openSection === 'section1' ? '−' : '+'}</span>
          </div>
          {openSection === 'section1' && (
            <div className="section-content">
              <div className="row row-upload-preview">
                <div className="col col-upload">
                  <UploadSection
                    onUpload={handleUpload}
                    onApply={handleApplyChanges}
                    loading={uploading}
                    fileName={fileName}
                  />
                </div>
                <div className="col col-preview">
                  <PreviewSection
                    text={extractedText}
                    setText={setExtractedText}
                    onSave={handleSaveText}
                    loading={savingText}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Collapsible Section 2: Job Details + Match Score ───────────────── */}
        <div className="collapsible-section">
          <div
            className="section-header"
            onClick={() => toggleSection('section2')}
          >
            <h2 className="section-title">2. Job Details & Match Score</h2>
            <span className="section-toggle">{openSection === 'section2' ? '−' : '+'}</span>
          </div>
          {openSection === 'section2' && (
            <div className="section-content">
              <div className="row row-job-match">
                <div className="col col-job">
                  <JobDetailsSection
                    jd={jd}
                    setJd={setJd}
                    additionalInfo={additionalInfo}
                    setAdditionalInfo={setAdditionalInfo}
                    models={models}
                    selectedModel={selectedModel}
                    setSelectedModel={setSelectedModel}
                    onScreen={handleScreen}
                    loading={screening}
                    fileName={fileName}
                  />
                </div>
                <div className="col col-match">
                  {screeningResult ? (
                    <ResultSection result={screeningResult} />
                  ) : (
                    <div className="result-placeholder">
                      <p>Click "Check Similarity" to see your match score</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Collapsible Section 3: Tailor & Fine-tune ───────────────── */}
        <div className="collapsible-section">
          <div
            className="section-header"
            onClick={() => toggleSection('section3')}
          >
            <h2 className="section-title">3. Tailor & Fine-tune CV</h2>
            <span className="section-toggle">{openSection === 'section3' ? '−' : '+'}</span>
          </div>
          {openSection === 'section3' && (
            <div className="section-content">
              <TailorSection
                activeTask={activeTailorTask}
                results={tailorResults}
                onTaskClick={handleTailorTask}
                onTailorAll={handleTailorAll}
                isRunning={isTailoring}
                runningTask={runningTask}
                selectedTasks={selectedTailorTasks}
                onToggleTask={(key) => setSelectedTailorTasks(prev => ({ ...prev, [key]: !prev[key] }))}
              />

              <FineTunePanel
                onFineTune={handleFineTune}
                loading={fineTuning}
                resultText={extractedText}
                disabled={!hasTailorResults}
                onSave={handleSaveText}
                setExtractedText={setExtractedText}
              />
            </div>
          )}
        </div>

        {/* ── Collapsible Section 4: Download CV ───────────────── */}
        <div className="collapsible-section">
          <div
            className="section-header"
            onClick={() => toggleSection('section4')}
          >
            <h2 className="section-title">4. Download Final CV</h2>
            <span className="section-toggle">{openSection === 'section4' ? '−' : '+'}</span>
          </div>
          {openSection === 'section4' && (
            <div className="section-content">
              <DownloadSection
                cvText={extractedText}
                fileName={fileName}
                selectedModel={selectedModel}
              />
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Toast */}
      {toast.show && (
        <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
      )}
    </>
  );
}

export default App;