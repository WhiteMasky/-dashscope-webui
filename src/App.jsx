import { useState, useRef, useEffect, useCallback } from 'react';
import { ALL_MODELS, getCategories, REGIONS } from './models';
import { submitTask, pollTask, extractResults } from './api';
import './App.css';

let historyStore = [];

function App() {
  const [apiKey, setApiKey] = useState('');
  const [region, setRegion] = useState('singapore');
  const [selectedModelId, setSelectedModelId] = useState(ALL_MODELS[0].id);
  const [params, setParams] = useState({});
  const [inputs, setInputs] = useState({});
  const [mediaFiles, setMediaFiles] = useState({});
  const [mediaPreviews, setMediaPreviews] = useState({});
  const [loading, setLoading] = useState(false);
  const [taskStatus, setTaskStatus] = useState(null);
  const [taskId, setTaskId] = useState(null);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [debugJson, setDebugJson] = useState(null);
  const [showDebug, setShowDebug] = useState(false);
  const [history, setHistory] = useState([]);
  const [showApiKey, setShowApiKey] = useState(false);
  const pollRef = useRef(null);

  const selectedModel = ALL_MODELS.find(m => m.id === selectedModelId);
  const categories = getCategories();

  useEffect(() => {
    if (!selectedModel) return;
    const newParams = {};
    for (const p of selectedModel.parameters) {
      if (p.default !== undefined) newParams[p.key] = p.default;
    }
    setParams(newParams);
    setInputs({});
    setMediaFiles({});
    setMediaPreviews({});
    setResults([]);
    setError(null);
    setTaskStatus(null);
    setTaskId(null);
    setDebugJson(null);
  }, [selectedModelId]);

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  const handleParamChange = (key, value) => setParams(prev => ({ ...prev, [key]: value }));
  const handleInputChange = (key, value) => setInputs(prev => ({ ...prev, [key]: value }));

  const handleFileChange = (key, files, multiple) => {
    const fileArr = Array.from(files);
    setMediaFiles(prev => ({ ...prev, [key]: multiple ? fileArr : fileArr[0] || null }));
    const previews = fileArr.map(f => ({ name: f.name, type: f.type, url: URL.createObjectURL(f) }));
    setMediaPreviews(prev => ({ ...prev, [key]: previews }));
  };

  const clearFile = (key) => {
    setMediaFiles(prev => ({ ...prev, [key]: null }));
    if (mediaPreviews[key]) mediaPreviews[key].forEach(p => URL.revokeObjectURL(p.url));
    setMediaPreviews(prev => ({ ...prev, [key]: null }));
  };

  const startPolling = useCallback((ak, rg, tid) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const data = await pollTask(ak, rg, tid);
        const status = data.output?.task_status;
        setTaskStatus(status);
        setDebugJson(data);
        if (status === 'SUCCEEDED') {
          clearInterval(pollRef.current);
          pollRef.current = null;
          const res = extractResults(data, selectedModel?.type);
          setResults(res);
          setLoading(false);
          const entry = { id: Date.now(), model: selectedModel?.name || selectedModelId, modelId: selectedModelId, time: new Date().toLocaleString(), results: res, taskId: tid };
          historyStore = [entry, ...historyStore].slice(0, 50);
          setHistory([...historyStore]);
        } else if (status === 'FAILED' || status === 'CANCELED') {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setError(data.output?.message || `Task ${status}`);
          setLoading(false);
        }
      } catch (e) {
        console.error('Poll error:', e);
      }
    }, 5000);
  }, [selectedModel, selectedModelId]);

  const handleSubmit = async () => {
    if (!apiKey.trim()) { setError('Please enter your API Key'); return; }
    setLoading(true); setError(null); setResults([]); setTaskStatus(null); setTaskId(null); setDebugJson(null);
    try {
      const processedMedia = {};
      for (const [k, v] of Object.entries(mediaFiles)) {
        if (v === null || v === undefined) continue;
        processedMedia[k] = Array.isArray(v) ? v : [v];
      }
      if (selectedModel.imageInputs && selectedModel.imageInputs.max > 0 && mediaFiles.images) {
        processedMedia.images = Array.isArray(mediaFiles.images) ? mediaFiles.images : [mediaFiles.images];
      }
      const result = await submitTask(apiKey, region, selectedModel, inputs, params, processedMedia);
      setDebugJson(result.data);
      if (result.isAsync) {
        const tid = result.data.output?.task_id;
        if (!tid) throw new Error('No task_id in response');
        setTaskId(tid);
        setTaskStatus('PENDING');
        startPolling(apiKey, region, tid);
      } else {
        const res = extractResults(result.data, selectedModel.type);
        setResults(res);
        setLoading(false);
        const entry = { id: Date.now(), model: selectedModel.name, modelId: selectedModelId, time: new Date().toLocaleString(), results: res };
        historyStore = [entry, ...historyStore].slice(0, 50);
        setHistory([...historyStore]);
      }
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    setLoading(false); setTaskStatus('CANCELED');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>DashScope Model Tester</h1>
        <p className="subtitle">Wan Video &middot; Qwen-Image &middot; Z-Image</p>
      </header>

      <div className="app-body">
        <div className="panel config-panel">
          <section className="section">
            <h2>API Configuration</h2>
            <div className="field">
              <label>API Key</label>
              <div className="api-key-row">
                <input type={showApiKey ? 'text' : 'password'} value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-..." className="input" />
                <button className="btn-icon" onClick={() => setShowApiKey(!showApiKey)} title={showApiKey ? 'Hide' : 'Show'}>{showApiKey ? '\u{1F648}' : '\u{1F441}'}</button>
              </div>
            </div>
            <div className="field">
              <label>Region</label>
              <select value={region} onChange={e => setRegion(e.target.value)} className="input">
                {Object.entries(REGIONS).map(([k, v]) => (<option key={k} value={k}>{v.label}</option>))}
              </select>
            </div>
          </section>

          <section className="section">
            <h2>Model</h2>
            <div className="field">
              <select value={selectedModelId} onChange={e => setSelectedModelId(e.target.value)} className="input model-select">
                {Array.from(categories.entries()).map(([cat, models]) => (
                  <optgroup key={cat} label={cat}>
                    {models.map(m => (<option key={m.id} value={m.id}>{m.name} ({m.apiMode === 'sync' ? 'Sync' : m.apiMode === 'async' ? 'Async' : 'Sync+Async'})</option>))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="model-badges">
              <span className={`badge ${selectedModel?.type}`}>{selectedModel?.type === 'image' ? 'Image' : 'Video'}</span>
              <span className="badge">{selectedModel?.apiMode}</span>
              <span className="badge">{selectedModel?.category}</span>
            </div>
          </section>

          {selectedModel?.inputs?.length > 0 && (
            <section className="section">
              <h2>Input</h2>
              {selectedModel.inputs.map(inp => (
                <div key={inp.key} className="field">
                  <label>{inp.label} {inp.required && <span className="required">*</span>}</label>
                  <textarea value={inputs[inp.key] || ''} onChange={e => handleInputChange(inp.key, e.target.value)} placeholder={inp.label} maxLength={inp.maxLength} rows={4} className="input textarea" />
                  {inp.maxLength && <span className="char-count">{(inputs[inp.key] || '').length}/{inp.maxLength}</span>}
                </div>
              ))}
            </section>
          )}

          {selectedModel?.imageInputs?.max > 0 && (
            <section className="section">
              <h2>{selectedModel.imageInputs.label}</h2>
              <div className="field">
                <input type="file" accept="image/*" multiple={selectedModel.imageInputs.max > 1} onChange={e => handleFileChange('images', e.target.files, selectedModel.imageInputs.max > 1)} className="file-input" />
                {mediaPreviews.images && (
                  <div className="file-previews">
                    {mediaPreviews.images.map((p, i) => (<div key={i} className="file-preview"><img src={p.url} alt={p.name} /><span>{p.name}</span></div>))}
                    <button className="btn-small btn-danger" onClick={() => clearFile('images')}>Clear</button>
                  </div>
                )}
              </div>
            </section>
          )}

          {selectedModel?.mediaInputs?.length > 0 && (
            <section className="section">
              <h2>Media Inputs</h2>
              {selectedModel.mediaInputs.map(mi => (
                <div key={mi.key} className="field">
                  <label>{mi.label} {!mi.optional && <span className="required">*</span>}</label>
                  <input type="file" accept={mi.accept} multiple={mi.multiple || false} onChange={e => handleFileChange(mi.key, e.target.files, mi.multiple || false)} className="file-input" />
                  {mediaPreviews[mi.key] && (
                    <div className="file-previews">
                      {mediaPreviews[mi.key].map((p, i) => (
                        <div key={i} className="file-preview">
                          {p.type.startsWith('image/') && <img src={p.url} alt={p.name} />}
                          {p.type.startsWith('video/') && <video src={p.url} controls style={{ maxWidth: 200, maxHeight: 120 }} />}
                          {p.type.startsWith('audio/') && <audio src={p.url} controls />}
                          <span>{p.name}</span>
                        </div>
                      ))}
                      <button className="btn-small btn-danger" onClick={() => clearFile(mi.key)}>Clear</button>
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}

          <section className="section">
            <h2>Parameters</h2>
            {selectedModel?.parameters.map(p => (
              <div key={p.key} className="field">
                <label>{p.label}</label>
                {p.type === 'select' ? (
                  <select value={params[p.key] ?? p.default ?? ''} onChange={e => handleParamChange(p.key, e.target.value)} className="input">
                    {p.options.map(o => (<option key={o} value={o}>{o}</option>))}
                  </select>
                ) : p.type === 'boolean' ? (
                  <label className="toggle-label">
                    <input type="checkbox" checked={params[p.key] ?? p.default ?? false} onChange={e => handleParamChange(p.key, e.target.checked)} />
                    <span className="toggle-text">{(params[p.key] ?? p.default) ? 'ON' : 'OFF'}</span>
                  </label>
                ) : p.type === 'number' ? (
                  <input type="number" value={params[p.key] ?? ''} onChange={e => handleParamChange(p.key, e.target.value)} min={p.min} max={p.max} placeholder={p.placeholder || `${p.min ?? ''} - ${p.max ?? ''}`} className="input" />
                ) : p.type === 'textarea' ? (
                  <textarea value={params[p.key] || ''} onChange={e => handleParamChange(p.key, e.target.value)} maxLength={p.maxLength} rows={2} className="input textarea" />
                ) : (
                  <input type="text" value={params[p.key] || ''} onChange={e => handleParamChange(p.key, e.target.value)} placeholder={p.placeholder || ''} className="input" />
                )}
              </div>
            ))}
          </section>

          <div className="submit-area">
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Generating...' : 'Generate'}
            </button>
            {loading && <button className="btn btn-danger" onClick={handleCancel}>Cancel</button>}
          </div>
        </div>

        <div className="panel result-panel">
          {taskStatus && (
            <section className="section status-section">
              <h2>Task Status</h2>
              <div className={`status-badge status-${taskStatus?.toLowerCase()}`}>{taskStatus}</div>
              {taskId && <div className="task-id">Task ID: <code>{taskId}</code></div>}
              {(taskStatus === 'PENDING' || taskStatus === 'RUNNING') && (
                <div className="polling-indicator"><div className="spinner" /><span>Polling every 5s...</span></div>
              )}
            </section>
          )}

          {error && (
            <section className="section error-section">
              <h2>Error</h2>
              <div className="error-box">{error}</div>
            </section>
          )}

          {results.length > 0 && (
            <section className="section">
              <h2>Results</h2>
              <div className="results-grid">
                {results.map((r, i) => (
                  <div key={i} className="result-item">
                    {r.type === 'image' ? (
                      <>
                        <img src={r.url} alt={`Result ${i + 1}`} className="result-image" />
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn btn-small">Open Full Size</a>
                      </>
                    ) : r.type === 'video' ? (
                      <>
                        <video src={r.url} controls className="result-video" />
                        <a href={r.url} target="_blank" rel="noopener noreferrer" download className="btn btn-small">Download Video</a>
                      </>
                    ) : (
                      <pre className="result-raw">{JSON.stringify(r, null, 2)}</pre>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <button className="btn btn-outline" onClick={() => setShowDebug(!showDebug)}>
              {showDebug ? 'Hide' : 'Show'} Raw JSON
            </button>
            {showDebug && debugJson && <pre className="debug-json">{JSON.stringify(debugJson, null, 2)}</pre>}
          </section>

          {history.length > 0 && (
            <section className="section">
              <h2>History ({history.length})</h2>
              <div className="history-list">
                {history.map(entry => (
                  <div key={entry.id} className="history-item">
                    <div className="history-meta">
                      <span className="history-model">{entry.model}</span>
                      <span className="history-time">{entry.time}</span>
                    </div>
                    <div className="history-results">
                      {entry.results.map((r, i) => (
                        <div key={i} className="history-thumb">
                          {r.type === 'image' ? <img src={r.url} alt="" /> : r.type === 'video' ? <video src={r.url} style={{ maxWidth: 100, maxHeight: 60 }} /> : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <footer className="app-footer">
        <p>DashScope Model Tester &middot; API calls are made directly from your browser &middot; Your API key is never stored on any server</p>
      </footer>
    </div>
  );
}

export default App;
