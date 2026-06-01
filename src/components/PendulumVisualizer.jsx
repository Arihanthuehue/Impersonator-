import React from 'react';

export default function PendulumVisualizer({ generationState }) {
  // generationState: 'idle' | 'anxiety' | 'authority' | 'empowerment' | 'done' | 'error'
  
  const getPhaseName = () => {
    switch (generationState) {
      case 'anxiety':
        return 'TRIGGERING ANXIETY: Setting high-urgency hook...';
      case 'authority':
        return 'ANCHORING AUTHORITY: Deploying credibility shields (सूत्रों के मुताबिक)...';
      case 'empowerment':
        return 'ACTIVATING EMPOWERMENT VALVE: Providing protective structural guides...';
      case 'done':
        return 'BROADCAST READY: Mobile scroll grid layout engineered successfully!';
      case 'error':
        return 'BROADCAST HALTED: Technical difficulties in editorial pipeline.';
      default:
        return 'EDITORIAL CHASSIS IDLE: Ready to anchor the broadcast pendulum.';
    }
  };

  const getActiveIndex = () => {
    if (generationState === 'anxiety') return 0;
    if (generationState === 'authority') return 1;
    if (generationState === 'empowerment') return 2;
    if (generationState === 'done') return 3;
    return -1;
  };

  return (
    <div className="pendulum-container glass-card">
      <div className="pendulum-header">
        <span className="live-icon">●</span>
        <h3>THE "SHOCK & RELIEF" EDITORIAL ENGINE</h3>
      </div>

      {/* Graphical Pendulum Simulation */}
      <div className="pendulum-track-wrapper">
        <div className={`pendulum-swing-arm state-${generationState}`}>
          <div className="pendulum-bob"></div>
        </div>
        <div className="pendulum-axis"></div>
      </div>

      {/* Narrative Pendulum Nodes */}
      <div className="pendulum-stages">
        <div className={`stage-node ${generationState === 'anxiety' ? 'active-anxiety animate-pulse' : ''} ${getActiveIndex() > 0 ? 'passed' : ''}`}>
          <div className="node-indicator">1</div>
          <div className="node-label">Anxiety Hook</div>
          <div className="node-sub">Shock / High Stakes</div>
        </div>

        <div className={`stage-node ${generationState === 'authority' ? 'active-authority animate-pulse' : ''} ${getActiveIndex() > 1 ? 'passed' : ''}`}>
          <div className="node-indicator">2</div>
          <div className="node-label">Authority Shield</div>
          <div className="node-sub">Third-party Credibility</div>
        </div>

        <div className={`stage-node ${generationState === 'empowerment' ? 'active-empowerment animate-pulse' : ''} ${getActiveIndex() > 2 ? 'passed' : ''}`}>
          <div className="node-indicator">3</div>
          <div className="node-label">Empowerment Valve</div>
          <div className="node-sub">Actionable Solutions</div>
        </div>

        <div className={`stage-node ${generationState === 'done' ? 'active-done' : ''}`}>
          <div className="node-indicator">✓</div>
          <div className="node-label">Grid Layout</div>
          <div className="node-sub">40-Word Micro-Grid</div>
        </div>
      </div>

      <div className="pendulum-footer-status">
        <div className={`status-ticker ${generationState}`}>
          <span className="ticker-label">STATUS</span>
          <span className="ticker-text">{getPhaseName()}</span>
        </div>
      </div>
    </div>
  );
}
