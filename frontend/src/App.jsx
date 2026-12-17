import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import Editor from '@monaco-editor/react';
import {
  Activity,
  Bot,
  Bug,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileCode2,
  LayoutDashboard,
  MessageCircle,
  Moon,
  Play,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  X,
  Zap
} from 'lucide-react';
import './App.css';

const API_URL = 'http://127.0.0.1:8000';


function App() {
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [verification, setVerification] = useState(null);
  const [execution, setExecution] = useState(null);
  const [apiError, setApiError] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I’m CodePilot Assistant. Ask me how to use the debugger, understand a report, or explore the features of this website.'
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleDebug = async () => {
    if (!code.trim()) {
      setApiError('Please enter some code before starting the analysis.');
      return;
    }

    setLoading(true);
    setApiError('');
    setReport(null);
    setVerification(null);
    setExecution(null);

    try {
      const response = await fetch(`${API_URL}/api/debug/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          code,
          error_message: errorMessage.trim() || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'The debugging request could not be completed.'
        );
      }

      setReport(data.report || null);
      setVerification(data.verification || null);
      setExecution(data.execution || null);
    } catch (error) {
      setApiError(
        error.message ||
        'Unable to connect to the debugging server. Make sure FastAPI is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCode('');
    setErrorMessage('');
    setReport(null);
    setVerification(null);
    setExecution(null);
    setApiError('');
  };

  const copyCode = async (text) => {
    try {
      await navigator.clipboard.writeText(text || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setApiError('Unable to copy. Please select and copy the code manually.');
    }
  };

  const sendChatMessage = async (message = chatInput) => {
    const question = message.trim();

    if (!question || chatLoading) return;

    const updatedMessages = [
      ...chatMessages,
      { role: 'user', content: question }
    ];

    setChatMessages(updatedMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/debug/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: question,
          context: report
            ? {
                error_name: report.error_name,
                root_cause: report.root_cause,
                recommended_fix: report.recommended_fix,
                verification_status: verification?.status
              }
            : null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'The assistant could not respond.');
      }

      setChatMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: data.answer || 'I could not generate an answer.'
        }
      ]);
    } catch (error) {
      setChatMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: `I couldn't connect to the assistant. ${error.message}`
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const suggestions = [
    'How do I debug my code?',
    'What does verification mean?',
    'How do I understand my report?'
  ];

  return (
    <div className={`app-shell ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Bug size={22} />
          </div>
          <div>
            <div className="brand-name">CodePilot<span> AI</span></div>
            <div className="brand-caption">INTELLIGENT DEBUGGING</div>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <button className="nav-item active">
          <LayoutDashboard size={18} />
          <span>Debugger</span>
        </button>

        <button
          className="nav-item"
          onClick={() => document.getElementById('analysis-results')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          })}
          disabled={!report}
        >
          <Activity size={18} />
          <span>Analysis results</span>
        </button>

        <div className="sidebar-label second-label">TOOLS</div>

        <button
          className="nav-item"
          onClick={() => setChatOpen(true)}
          aria-controls="codepilot-chat"
          aria-expanded={chatOpen}
        >
          <MessageCircle size={18} />
          <span>AI Assistant</span>
          <span className="nav-new">AI</span>
        </button>

        <button className="nav-item" onClick={handleReset}>
          <Plus size={18} />
          <span>New session</span>
        </button>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-card-top">
              <span className="status-dot" />
              <span>System status</span>
              <span className="online-text">Ready</span>
            </div>
            <p>Your debugging workspace is ready.</p>
          </div>

          <button
            className="nav-item theme-button"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{darkMode ? 'Light appearance' : 'Dark appearance'}</span>
          </button>

          <div className="profile">
            <div className="profile-avatar">CP</div>
            <div>
              <div className="profile-name">CodePilot Workspace</div>
              <div className="profile-caption">AI Developer Tools</div>
            </div>
            <Settings size={17} className="profile-settings" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-slash">/</span>
            <strong>Code debugger</strong>
          </div>

          <div className="topbar-actions">
            <div className="connection-status">
              <span className="status-dot" />
              Backend connection
            </div>
            <button
              className="icon-button"
              title="Toggle appearance"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="top-avatar">CP</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} />
                YOUR AI-POWERED DEBUGGING WORKSPACE
              </div>
              <h1>Debug smarter.<br /><span>Build with confidence.</span></h1>
              <p>
                Find errors, understand their root causes, and get
                actionable fixes with your AI debugging assistant.
              </p>
            </div>

            <div className="welcome-decoration">
              <div className="decoration-orbit orbit-one" />
              <div className="decoration-orbit orbit-two" />
              <div className="decoration-core">
                <Code2 size={35} />
              </div>
              <Sparkles className="decoration-spark spark-one" size={20} />
              <Zap className="decoration-spark spark-two" size={17} />
            </div>
          </section>

          <section className="feature-strip">
            <div className="feature-item">
              <div className="feature-icon purple"><Bug size={18} /></div>
              <div><strong>Smart detection</strong><span>Identify code issues</span></div>
            </div>
            <div className="feature-item">
              <div className="feature-icon blue"><Sparkles size={18} /></div>
              <div><strong>AI explanations</strong><span>Understand root causes</span></div>
            </div>
            <div className="feature-item">
              <div className="feature-icon green"><ShieldCheck size={18} /></div>
              <div><strong>Code verification</strong><span>Test suggested fixes</span></div>
            </div>
          </section>

          <section className="workspace-heading">
            <div>
              <h2>Debugging workspace</h2>
              <p>Enter your code and let CodePilot analyze it.</p>
            </div>
            <button className="reset-button" onClick={handleReset}>
              <Trash2 size={15} /> Clear workspace
            </button>
          </section>

          <section className="workspace-grid">
            <div className="panel editor-panel">
              <div className="panel-header">
                <div className="panel-title">
                  <div className="panel-title-icon"><FileCode2 size={17} /></div>
                  <div>
                    <strong>Code editor</strong>
                    <span>Write or paste your code</span>
                  </div>
                </div>
                <div className="editor-tools">
                  <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                    className="language-select"
                  >
                    <option value="python">Python</option>
                  </select>
                  <button
                    className="small-icon-button"
                    title="Copy code"
                    onClick={() => copyCode(code)}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
              </div>

              <div className="editor-container">
                <Editor
                  height="390px"
                  language={language}
                  theme={darkMode ? 'vs-dark' : 'light'}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    roundedSelection: true,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 4,
                    padding: { top: 16 },
                    wordWrap: 'on',
                    fontFamily: 'JetBrains Mono, Consolas, monospace'
                  }}
                />
              </div>

              <div className="editor-footer">
                <span><span className="footer-dot" /> Ready to analyze</span>
                <span>{code.split('\n').length} lines</span>
              </div>

              <div className="error-input-area">
                <label htmlFor="error-message">
                  Existing error message <span>OPTIONAL</span>
                </label>
                <textarea
                  id="error-message"
                  value={errorMessage}
                  onChange={(event) => setErrorMessage(event.target.value)}
                  placeholder="Paste your existing error or traceback here..."
                  rows={3}
                />
              </div>

              {apiError && (
                <div className="error-alert">
                  <Bug size={17} />
                  <span>{apiError}</span>
                  <button onClick={() => setApiError('')}><X size={15} /></button>
                </div>
              )}

              <button
                className="debug-button"
                onClick={handleDebug}
                disabled={loading || !code.trim()}
              >
                {loading ? (
                  <>
                    <span className="loading-spinner" />
                    Analyzing your code...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Debug my code
                    <Play size={15} />
                  </>
                )}
              </button>

              <p className="privacy-note">
                <ShieldCheck size={14} />
                Review generated code before using it in your projects.
              </p>
            </div>

            <div className="panel results-panel" id="analysis-results">
              <div className="panel-header results-header">
                <div className="panel-title">
                  <div className="panel-title-icon result-icon"><Sparkles size={17} /></div>
                  <div>
                    <strong>AI diagnosis</strong>
                    <span>Your debugging insights</span>
                  </div>
                </div>
                {report && (
                  <span className="complete-badge">
                    <CheckCircle2 size={13} /> Complete
                  </span>
                )}
              </div>

              {!report && !loading && !execution && (
                <div className="empty-results">
                  <div className="empty-illustration">
                    <div className="empty-glow" />
                    <Bot size={42} />
                    <Sparkles size={18} className="empty-spark" />
                  </div>
                  <h3>Your insights will appear here</h3>
                  <p>
                    Submit your code to receive an AI-generated explanation,
                    possible fixes, and a verified correction.
                  </p>
                  <div className="empty-steps">
                    <div><span>01</span> Enter your code</div>
                    <div><span>02</span> Run AI analysis</div>
                    <div><span>03</span> Review your solution</div>
                  </div>
                </div>
              )}

              {loading && (
                <div className="analyzing-state">
                  <div className="analyzing-animation">
                    <div className="analyzing-ring" />
                    <Sparkles size={28} />
                  </div>
                  <h3>Analyzing your code</h3>
                  <p>Checking your code and preparing an AI diagnosis...</p>
                  <div className="progress-track"><div /></div>
                  <span className="progress-caption">This may take a little while.</span>
                </div>
              )}

              {report && (
                <div className="report-content">
                  <div className="error-summary">
                    <div className="error-summary-icon"><Bug size={19} /></div>
                    <div>
                      <span>DETECTED ERROR</span>
                      <h3>{report.error_name || 'Detected issue'}</h3>
                      <p>
                        {report.line_number
                          ? `Line ${report.line_number}`
                          : 'Location not identified'}
                        {report.error_location
                          ? ` · ${report.error_location}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="report-section">
                    <h4><Activity size={16} /> Root cause</h4>
                    <p>{report.root_cause || 'No root cause explanation was provided.'}</p>
                  </div>

                  <div className="report-section">
                    <h4><LightbulbIcon /> Possible fixes</h4>
                    {report.possible_fixes?.length ? (
                      <ul className="fix-list">
                        {report.possible_fixes.map((fix, index) => (
                          <li key={index}><span>{index + 1}</span>{fix}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No alternative fixes were provided.</p>
                    )}
                  </div>

                  <div className="recommended-fix">
                    <div className="recommended-heading">
                      <Sparkles size={15} /> RECOMMENDED FIX
                    </div>
                    <p>{report.recommended_fix || 'No recommendation available.'}</p>
                  </div>

                  {report.corrected_code && (
                    <div className="corrected-code-section">
                      <div className="corrected-code-heading">
                        <h4><Code2 size={16} /> Corrected code</h4>
                        <button onClick={() => copyCode(report.corrected_code)}>
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <Editor
                        height="180px"
                        language={language}
                        theme={darkMode ? 'vs-dark' : 'light'}
                        value={report.corrected_code}
                        options={{
                          readOnly: true,
                          minimap: { enabled: false },
                          fontSize: 13,
                          lineNumbers: 'on',
                          scrollBeyondLastLine: false,
                          automaticLayout: true,
                          wordWrap: 'on',
                          padding: { top: 12 }
                        }}
                      />
                    </div>
                  )}

                  {verification && (
                    <div className={`verification-card ${verification.verified ? 'passed' : 'failed'}`}>
                      <div className="verification-heading">
                        {verification.verified
                          ? <CheckCircle2 size={19} />
                          : <Bug size={19} />}
                        <div>
                          <strong>
                            Verification {verification.status || (verification.verified ? 'Passed' : 'Failed')}
                          </strong>
                          <span>
                            {verification.verified
                              ? 'The corrected code executed successfully.'
                              : 'The corrected code did not execute successfully.'}
                          </span>
                        </div>
                      </div>
                      <div className="verification-output">
                        <div className="verification-detail">
                          <strong>OUTPUT:</strong>
                          <span>{verification.output ?? 'None'}</span>
                        </div>

                        <div className="verification-detail">
                          <strong>ERROR:</strong>
                          <span>{verification.error ?? 'None'}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {execution && !report && (
                <div className="execution-result">
                  <CheckCircle2 size={22} />
                  <h3>No error detected</h3>
                  <p>Your code completed without a detected error.</p>
                  <pre>{execution.output ?? 'None'}</pre>
                  <span>Execution error: {execution.error ?? 'None'}</span>
                </div>
              )}
            </div>
          </section>

          <footer className="page-footer">
            <span>© 2026 CodePilot AI</span>
            <span>Built for smarter debugging <Sparkles size={13} /></span>
          </footer>
        </div>
      </main>

      <button
        className="chat-launcher"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Open AI assistant"
        aria-controls="codepilot-chat"
        aria-expanded={chatOpen}
      >
        {chatOpen ? <X size={23} /> : <MessageCircle size={23} />}
        {!chatOpen && <span className="chat-launcher-pulse" />}
      </button>

      {chatOpen && (
        <section
          className="chat-window"
          id="codepilot-chat"
          aria-label="AI assistant chat"
        >
          <div className="chat-header">
            <div className="chat-header-avatar"><Bot size={20} /></div>
            <div>
              <strong>CodePilot Assistant</strong>
              <span><span className="status-dot" /> Your website guide</span>
            </div>
            <button onClick={() => setChatOpen(false)}><X size={18} /></button>
          </div>

          <div className="chat-messages">
            {chatMessages.map((message, index) => (
              <div
                key={index}
                className={`chat-message ${message.role}`}
              >
                {message.role === 'assistant' && (
                  <div className="chat-message-avatar"><Bot size={15} /></div>
                )}
                <div className="chat-bubble">
                  {message.role === 'assistant' ? (
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  ) : (
                    message.content
                  )}
                </div>
              </div>  
            ))}

            {chatLoading && (
              <div className="chat-typing">
                <span /><span /><span />
                <small>Assistant is thinking...</small>
              </div>
            )}

            {chatMessages.length === 1 && (
              <div className="chat-suggestions">
                <span>TRY ASKING</span>
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendChatMessage(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="chat-input-area"
            onSubmit={(event) => {
              event.preventDefault();
              sendChatMessage();
            }}
          >
            <textarea
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendChatMessage();
                }
              }}
              placeholder="Ask about CodePilot..."
              rows={1}
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              aria-label="Send message"
            >
              <Send size={17} />
            </button>
          </form>
          <div className="chat-disclaimer">AI responses can sometimes be inaccurate.</div>
        </section>
      )}
    </div>
  );
}

function LightbulbIcon() {
  return <Sparkles size={16} />;
}

export default App;
