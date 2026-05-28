import { Sparkles, Search, CheckCircle, Lightbulb, Copy, Share2 } from 'lucide-react';

function InfoPanel({ appState, detectionResult, funFactData, error, onCopyFact }) {
  const isIdle = appState === 'idle';
  const isAnalyzing = appState === 'analyzing';
  const isResult = appState === 'result';

  const renderIdleState = () => (
    <div id="state-idle" className="result-card idle-card">
      <div className="idle-icon">
        <Sparkles size={40} />
      </div>
      <h2>Scan Sayuran</h2>
      <p>Ketuk tombol di bawah untuk memulai dan temukan fakta menarik tentang sayuran!</p>
      {error && (
        <p style={{ color: '#ef4444', fontSize: '0.8125rem', marginTop: '1rem' }}>
          {error}
        </p>
      )}
    </div>
  );

  const renderAnalyzingState = () => (
    <div id="state-loading" className="result-card loading-card">
      <div className="loading-animation">
<<<<<<< HEAD
        <div className="loading-ring"></div>
=======
        <div className="loading-ring" />
>>>>>>> 487b9024 (Update All)
        <div className="loading-icon">
          <Search size={24} />
        </div>
      </div>
      <h2>Mencari...</h2>
      <p>Sedang mengidentifikasi sayuran Anda</p>
    </div>
  );

  const renderResultState = () => {
    if (!detectionResult) return null;

    const confidence = Math.round(detectionResult.score * 100);

    const renderFunFactContent = () => {
      if (funFactData === null) {
        return (
          <div id="fun-fact-loading" className="fun-fact-loading">
<<<<<<< HEAD
            <div className="fun-fact-loading-spinner"></div>
            <span>Memuat fakta menarik...</span>
=======
            <div className="fun-fact-loading-spinner" />
            <span>Generating AI Response...</span>
>>>>>>> 487b9024 (Update All)
          </div>
        );
      }

      if (funFactData === 'error') {
        return (
<<<<<<< HEAD
          <div style={{
            padding: '0.75rem',
            background: '#fef3c7',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.875rem',
            color: '#92400e'
          }}>
            Gagal menghasilkan fakta menarik. Mode offline atau layanan tidak tersedia.
=======
          <div className="warning-box">
            Gagal menghasilkan fakta menarik. Mode offline atau model AI belum tersedia di cache.
>>>>>>> 487b9024 (Update All)
          </div>
        );
      }

      return funFactData;
    };

    return (
      <div id="state-result" className="result-card result-main">
        <div className="detected-badge">
          <CheckCircle size={14} />
          <span id="detected-name">{detectionResult.className}</span>
        </div>

        <div className="fun-fact-card">
          <div className="fun-fact-icon">
            <Lightbulb size={28} />
          </div>
          <div id="fun-fact-content">
            <div id="fun-fact-text" className="fun-fact-text">
              {renderFunFactContent()}
            </div>
            {funFactData && funFactData !== 'error' && (
              <button
                id="btn-copy"
<<<<<<< HEAD
                className="copy-btn"
                onClick={onCopyFact}
                title="Salin fakta"
=======
                type="button"
                className="copy-btn"
                onClick={onCopyFact}
                title="Copy Fun Fact"
                aria-label="Copy Fun Fact"
>>>>>>> 487b9024 (Update All)
              >
                <Copy size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="confidence-bar">
          <span className="confidence-label">Kepercayaan</span>
          <div className="confidence-track">
            <div
              id="confidence-fill"
              className="confidence-fill"
              style={{ width: `${confidence}%` }}
<<<<<<< HEAD
            ></div>
=======
            />
>>>>>>> 487b9024 (Update All)
          </div>
          <span id="detected-confidence" className="confidence-value">{confidence}%</span>
        </div>

        <div className="share-hint">
          <Share2 size={14} />
          <span>Salin dan bagikan ke teman!</span>
        </div>
      </div>
    );
  };

  return (
    <section className="results-section" aria-live="polite">
      {isIdle && renderIdleState()}
      {isAnalyzing && renderAnalyzingState()}
      {isResult && renderResultState()}
    </section>
  );
}

export default InfoPanel;
