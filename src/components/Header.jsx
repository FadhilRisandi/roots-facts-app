import { Download, Sprout, Wifi, WifiOff } from 'lucide-react';

function Header({ modelStatus, isOnline, canInstall, onInstall }) {
  const isModelReady = modelStatus === 'Model AI Siap';

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <Sprout size={20} />
          <span>RootFacts</span>
        </div>

        <div className="header-actions">
          {canInstall && (
            <button
              type="button"
              className="install-btn"
              onClick={onInstall}
              aria-label="Install app"
              title="Install app"
            >
              <Download size={16} />
            </button>
          )}

          <div className="status-pill">
            <span className={`status-dot ${isModelReady ? 'active' : ''}`} />
            <span>{modelStatus}</span>
          </div>

          <div className={`network-pill ${isOnline ? 'active' : ''}`} title={isOnline ? 'Online' : 'Offline'}>
            {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
