import React, { useState, useEffect } from 'react';

export default function SettingsModal({ isOpen, onClose, onSave, currentModel, currentApiKey }) {
  const [apiKey, setApiKey] = useState(currentApiKey || '');
  const [model, setModel] = useState(currentModel || 'gemini-1.5-flash');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setApiKey(currentApiKey || '');
    setModel(currentModel || 'gemini-1.5-flash');
  }, [currentApiKey, currentModel, isOpen]);

  const handleSave = (e) => {
    e.preventDefault();
    onSave({ apiKey, model });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-card animate-zoom">
        <div className="modal-header">
          <div className="brand-badge-small">
            <span className="dot-red"></span> AJ TAK ENGINE CONFIG
          </div>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <form onSubmit={handleSave} className="settings-form">
          <h2 className="settings-title">Engine Configuration</h2>
          <p className="settings-desc">
            To generate live articles, provide your Google Gemini API Key. It is stored 100% locally in your browser's storage and never leaves your machine.
          </p>

          <div className="form-group">
            <label htmlFor="apiKey">Gemini API Key</label>
            <div className="input-with-button">
              <input
                id="apiKey"
                type={showKey ? "text" : "password"}
                placeholder="AIzaSy..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
                className="custom-input"
              />
              <button
                type="button"
                className="toggle-visibility-btn"
                onClick={() => setShowKey(!showKey)}
              >
                {showKey ? "Hide" : "Show"}
              </button>
            </div>
            <p className="field-hint">
              Get an API key from the <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer">Google AI Studio</a>.
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="model">Gemini Model</label>
            <select
              id="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="custom-select"
            >
              <option value="gemini-1.5-flash">Gemini 1.5 Flash (Super Fast & Responsive)</option>
              <option value="gemini-2.0-flash">Gemini 2.0 Flash (Next-Gen Fast Generation)</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Ultra Editorial & Deep Analysis)</option>
            </select>
          </div>

          <div className="modal-actions">
            <button 
              type="button" 
              className="btn-secondary" 
              style={{ marginRight: 'auto', border: '1px dashed var(--brand-gold)', color: 'var(--brand-gold)' }}
              onClick={() => {
                setApiKey('DEMO');
                onSave({ apiKey: 'DEMO', model });
                setSaved(true);
                setTimeout(() => {
                  setSaved(false);
                  onClose();
                }, 1000);
              }}
            >
              ⭐ Try Demo Mode
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={`btn-primary ${saved ? 'btn-success' : ''}`}>
              {saved ? "Saved Securely!" : "Save Configuration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
