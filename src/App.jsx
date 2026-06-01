import React, { useState, useEffect } from 'react';
import { generateArticle, parseArticle } from './utils/gemini';



const formatBoldDrops = (text) => {
  if (!text) return "";
  const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <strong key={index} className="bold-drop">{part}</strong>;
    }
    return part;
  });
};

function RenderArticle({ parsed }) {
  if (!parsed) return null;
  const { titleSegment, subtitleSegment, leadParagraph, sections, headlineWords, leadWords, isFallbackQuota } = parsed;

  return (
    <article className="rendered-article hi-font">
      {isFallbackQuota && (
        <div className="quota-warning-toast">
          ⚠ API quota limit exceeded — Offline simulation mode active
        </div>
      )}
      <h1 className="article-title">
        {titleSegment}
        {subtitleSegment && <span className="article-subtitle">{subtitleSegment}</span>}
      </h1>
      
      {/* Editorial word count badges */}
      <div className="editorial-meta-row animate-fade-in">
        <span className={`meta-badge ${headlineWords >= 12 && headlineWords <= 17 ? 'valid' : 'warning'}`}>
          Headline: {headlineWords} words {headlineWords >= 12 && headlineWords <= 17 ? '✓' : '(limit: 12-17)'}
        </span>
        {leadParagraph && (
          <span className={`meta-badge ${leadWords >= 25 && leadWords <= 45 ? 'valid' : 'warning'}`}>
            Lead: {leadWords} words {leadWords >= 25 && leadWords <= 45 ? '✓' : '(limit: 25-45)'}
          </span>
        )}
      </div>

      {leadParagraph && (
        <div className="article-lead">
          <p>{formatBoldDrops(leadParagraph)}</p>
        </div>
      )}
      
      <div className="article-body">
        {sections.map((section, idx) => (
          <div key={idx} className="article-section">
            {section.subheading && (
              <h3 className="section-subheading">{formatBoldDrops(section.subheading)}</h3>
            )}
            {section.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="article-paragraph">{formatBoldDrops(p)}</p>
            ))}
          </div>
        ))}
      </div>
    </article>
  );
}

export default function App() {
  const [provider, setProvider]     = useState('gemini'); // 'gemini' | 'openai' | 'anthropic'
  const [apiKey, setApiKey]         = useState('');
  const [model, setModel]           = useState('');
  const [usingEnvKey, setUsingEnvKey] = useState(false); // True when using Vercel/env default key

  
  const [keyInput, setKeyInput]     = useState('');
  const [modelInput, setModelInput] = useState('');
  const [keySaved, setKeySaved]     = useState(false);
  const [showKeyPanel, setShowKeyPanel] = useState(false);

  const [topic, setTopic]     = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Preparing bulletin...');
  const [article, setArticle] = useState(null);
  const [error, setError]     = useState('');

  // Helper: get env key for a provider
  const getEnvKey = (prov) => {
    if (prov === 'gemini') return import.meta.env.VITE_GEMINI_API_KEY || '';
    if (prov === 'openai') return import.meta.env.VITE_OPENAI_API_KEY || '';
    if (prov === 'anthropic') return import.meta.env.VITE_ANTHROPIC_API_KEY || '';
    return '';
  };

  // Load saved config from localStorage on mount
  useEffect(() => {
    const savedProvider = localStorage.getItem('ai_provider') || 'gemini';
    const savedKey = localStorage.getItem('ai_api_key');
    const savedModel = localStorage.getItem('ai_model') || '';

    setProvider(savedProvider);
    if (savedKey) {
      // User has a custom key saved
      setApiKey(savedKey);
      setKeyInput(savedKey);
      setModel(savedModel);
      setModelInput(savedModel);
      setKeySaved(true);
      setUsingEnvKey(false);
    } else {
      // No custom key — check for env/Vercel default key
      const envKey = getEnvKey(savedProvider);
      if (envKey) {
        // Use the env key silently — no config panel needed
        setApiKey(envKey);
        setKeySaved(true);
        setUsingEnvKey(true);
        const defaultModel = savedProvider === 'gemini' ? 'gemini-2.5-flash' : savedProvider === 'openai' ? 'gpt-4o-mini' : 'claude-3-5-sonnet-latest';
        setModel(savedModel || defaultModel);
        setModelInput(savedModel || defaultModel);
      } else {
        // No env key either — show config panel
        setShowKeyPanel(true);
        const defaultModel = savedProvider === 'gemini' ? 'gemini-2.5-flash' : savedProvider === 'openai' ? 'gpt-4o-mini' : 'claude-3-5-sonnet-latest';
        setModelInput(defaultModel);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update default model selection when provider changes in panel
  const handleProviderChange = (newProvider) => {
    setProvider(newProvider);
    const defaultModel = newProvider === 'gemini' ? 'gemini-2.5-flash' : newProvider === 'openai' ? 'gpt-4o-mini' : 'claude-3-5-sonnet-latest';
    setModelInput(defaultModel);
    // Update env key display if we're using env keys
    if (usingEnvKey) {
      const envKey = getEnvKey(newProvider);
      setApiKey(envKey || '');
      if (!envKey) {
        setKeySaved(false);
        setShowKeyPanel(true);
      }
    }
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    const trimmedKey = keyInput.trim();
    if (!trimmedKey) return;
    


    localStorage.setItem('ai_provider', provider);
    localStorage.setItem('ai_api_key', trimmedKey);
    localStorage.setItem('ai_model', modelInput.trim());

    setApiKey(trimmedKey);
    setModel(modelInput.trim());
    setKeySaved(true);
    setUsingEnvKey(false);
    setShowKeyPanel(false);
    setError('');
  };

  // Reset to the shared env/Vercel key (clears custom key)
  const handleResetToSharedKey = () => {
    localStorage.removeItem('ai_api_key');
    localStorage.removeItem('ai_model');
    const envKey = getEnvKey(provider);
    if (envKey) {
      setApiKey(envKey);
      setUsingEnvKey(true);
      setKeySaved(true);
      setKeyInput('');
      setShowKeyPanel(false);
      setArticle(null);
      setError('');
    } else {
      setApiKey('');
      setUsingEnvKey(false);
      setKeySaved(false);
      setShowKeyPanel(true);
    }
  };

  const handleClearConfig = () => {
    localStorage.removeItem('ai_provider');
    localStorage.removeItem('ai_api_key');
    localStorage.removeItem('ai_model');

    setApiKey('');
    setKeyInput('');
    setModel('');
    setModelInput('gemini-2.5-flash');
    setProvider('gemini');
    setKeySaved(false);
    setUsingEnvKey(false);
    setShowKeyPanel(true);
    setArticle(null);
    setError('');
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim() || !apiKey) return;
    setLoading(true);
    setLoadingStatus('Preparing bulletin...');
    setError('');
    setArticle(null);

    try {
      const raw = await generateArticle({
        provider,
        apiKey,
        model: model || undefined,
        topic,
        onRetry: (retriesLeft, nextDelay, totalRetries) => {
          const attemptNum = totalRetries - retriesLeft + 1;
          setLoadingStatus(`API Rate/Quota Limit Exceeded. Retrying in ${nextDelay / 1000}s... (Attempt ${attemptNum}/${totalRetries})`);
        }
      });
      setArticle(parseArticle(raw));
    } catch (err) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const getProviderLabel = (p) => {
    if (p === 'gemini') return 'Google Gemini';
    if (p === 'openai') return 'OpenAI';
    if (p === 'anthropic') return 'Anthropic Claude';
    return p;
  };

  const getModelLabel = () => {
    if (model) return model;
    if (provider === 'gemini') return 'gemini-2.5-flash (Default)';
    if (provider === 'openai') return 'gpt-4o-mini (Default)';
    if (provider === 'anthropic') return 'claude-3-5-sonnet-latest (Default)';
    return 'Default';
  };

  return (
    <div className="app-container">

      {/* ── API Configuration Panel ── */}
      {showKeyPanel ? (
        <div className="key-panel glass-card">
          <div className="key-panel-header">
            <span className="key-panel-label">Defense Desk Engine Settings</span>
            {keySaved && (
              <button className="btn-ghost" onClick={() => setShowKeyPanel(false)}>
                ✕ Close
              </button>
            )}
          </div>

          <form onSubmit={handleSaveConfig} className="config-form">
            {/* Provider Selector */}
            <div className="form-group-custom">
              <label className="input-label-small">Select AI Platform</label>
              <div className="provider-selector-grid">
                <button
                  type="button"
                  className={`provider-tab ${provider === 'gemini' ? 'active' : ''}`}
                  onClick={() => handleProviderChange('gemini')}
                >
                  Google Gemini
                </button>
                <button
                  type="button"
                  className={`provider-tab ${provider === 'openai' ? 'active' : ''}`}
                  onClick={() => handleProviderChange('openai')}
                >
                  OpenAI
                </button>
                <button
                  type="button"
                  className={`provider-tab ${provider === 'anthropic' ? 'active' : ''}`}
                  onClick={() => handleProviderChange('anthropic')}
                >
                  Claude
                </button>
              </div>
            </div>

            {/* API Key Input */}
            <div className="form-group-custom">
              <div className="label-row-link">
                <label className="input-label-small">Enter API Key</label>
                <a
                  href={
                    provider === 'gemini'
                      ? "https://aistudio.google.com/apikey"
                      : provider === 'openai'
                      ? "https://platform.openai.com/api-keys"
                      : "https://console.anthropic.com/"
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="key-link-small"
                >
                  Get Key →
                </a>
              </div>
              <input
                type="password"
                className="key-input-full"
                placeholder={
                  provider === 'gemini'
                    ? "AIzaSy..."
                    : provider === 'openai'
                    ? "sk-proj-..."
                    : "sk-ant-..."
                }
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                required
                autoComplete="off"
                spellCheck={false}
              />
            </div>




            {/* Model Selection Dropdown & Custom Model Input */}
            <div className="form-group-custom">
              <label className="input-label-small">Select or type model</label>
              <div className="model-selection-row">
                <select
                  className="model-select-dropdown"
                  value={
                    ['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-flash-latest',
                     'gpt-4o-mini', 'gpt-4o', 'o3-mini',
                     'claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'].includes(modelInput)
                      ? modelInput
                      : 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value === 'custom') {
                      setModelInput('');
                    } else {
                      setModelInput(e.target.value);
                    }
                  }}
                >
                  {provider === 'gemini' && (
                    <>
                      <option value="gemini-2.5-flash">gemini-2.5-flash (Recommended)</option>
                      <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                      <option value="gemini-2.5-pro">gemini-2.5-pro</option>
                      <option value="gemini-flash-latest">gemini-flash-latest (1.5 Flash)</option>
                    </>
                  )}
                  {provider === 'openai' && (
                    <>
                      <option value="gpt-4o-mini">gpt-4o-mini (Fast & Cost-effective)</option>
                      <option value="gpt-4o">gpt-4o (High Quality)</option>
                      <option value="o3-mini">o3-mini</option>
                    </>
                  )}
                  {provider === 'anthropic' && (
                    <>
                      <option value="claude-3-5-sonnet-latest">claude-3-5-sonnet-latest</option>
                      <option value="claude-3-5-haiku-latest">claude-3-5-haiku-latest</option>
                    </>
                  )}
                  <option value="custom">Custom model name...</option>
                </select>

                {!['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-flash-latest',
                  'gpt-4o-mini', 'gpt-4o', 'o3-mini',
                  'claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'].includes(modelInput) && (
                  <input
                    type="text"
                    className="model-custom-input"
                    placeholder="e.g. gpt-4-turbo"
                    value={modelInput}
                    onChange={(e) => setModelInput(e.target.value)}
                    required
                  />
                )}
              </div>
            </div>

            <button type="submit" className="btn-primary btn-save-config">
              Save Settings
            </button>
          </form>
        </div>
      ) : (
        /* ── Active Configuration Status Bar ── */
        <div className="key-status-bar">
          <span className={`key-dot ${usingEnvKey ? 'env-key' : 'custom-key'}`} />
          <span className="key-status-text">
            {usingEnvKey ? (
              <>
                <span className="key-badge env">Shared Key</span>
                {' '}<strong>{getProviderLabel(provider)}</strong> ({getModelLabel()})
              </>
            ) : (
              <>
                <span className="key-badge custom">⭐ Custom Key</span>
                {' '}<strong>{getProviderLabel(provider)}</strong> ({getModelLabel()})
              </>
            )}
          </span>
          <button className="btn-ghost-sm" onClick={() => setShowKeyPanel(true)}>
            {usingEnvKey ? 'Override Key' : 'Configure'}
          </button>
          {!usingEnvKey && getEnvKey(provider) && (
            <button className="btn-ghost-sm" onClick={handleResetToSharedKey}>
              Use Shared Key
            </button>
          )}
          <button className="btn-ghost-sm danger" onClick={handleClearConfig}>
            Reset
          </button>
        </div>
      )}

      {/* ── Input Bar ── */}
      <div className="controls-deck glass-card">
        <form onSubmit={handleGenerate} className="input-row">
          <textarea
            id="topic"
            className="custom-textarea"
            rows={2}
            placeholder="Enter headline or topic... (e.g. India successfully tests Suryastra missile)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            disabled={!apiKey}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !apiKey || !topic.trim()}
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </form>
        {!apiKey && (
          <p className="no-key-hint">↑ Configure AI engine first</p>
        )}
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* ── Article Output ── */}
      <div className="article-column glass-card">
        <div className="column-header-mono">Aaj Tak Defence Bulletin</div>

        {loading && <div className="loader-pulse">{loadingStatus}</div>}

        {!loading && !article && (
          <div className="empty-state-text">
            {apiKey
              ? 'Enter a headline or topic above and press Generate'
              : 'Configure API Key to generate article'}
          </div>
        )}

        {!loading && article && <RenderArticle parsed={article} />}
      </div>

    </div>
  );
}
