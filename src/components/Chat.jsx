import { useState, useRef, useEffect, Fragment } from 'react';
import { Send, CheckCircle, ArrowUp, Zap } from 'lucide-react';
import Message from './Message';
import { diagnoseIssue } from '../api/claude';

const SAMPLE_PROMPTS = [
  'My VPN keeps disconnecting every 10 minutes.',
  'I cannot access SharePoint — access denied.',
  'Laptop is extremely slow after the Windows update.',
  'Outlook is not syncing emails since this morning.',
  'I accidentally deleted a file from OneDrive.',
];

const PHASE_LABELS = ['Diagnosing', 'Resolving', 'Escalated'];

function PhaseStepper({ phase }) {
  const activeIndex = { diagnosing: 0, resolving: 1, escalated: 2 }[phase] ?? -1;

  const stepState = (i) => {
    if (activeIndex === -1) return 'pending';
    if (i < activeIndex) return 'done';
    if (i === activeIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="phase-stepper">
      {PHASE_LABELS.map((label, i) => (
        <Fragment key={label}>
          <div className={`phase-step ${stepState(i)}`}>
            <div className="phase-step-icon">
              {stepState(i) === 'done' ? '✓' : i + 1}
            </div>
            <span className="phase-step-label">{label}</span>
          </div>
          {i < PHASE_LABELS.length - 1 && (
            <div className={`phase-connector ${stepState(i) === 'done' ? 'done' : ''}`} />
          )}
        </Fragment>
      ))}
    </div>
  );
}

// Derive the correct phase from a messages array (used on initial load from localStorage)
function derivePhase(msgs) {
  const last = [...msgs].reverse().find(m => m.role === 'agent' && m.data);
  if (!last) return 'idle';
  return last.data?.needs_escalation ? 'escalated' : 'resolving';
}

export default function Chat({
  messages,
  setMessages,
  conversationHistory,
  setConversationHistory,
  onTicketCreated,
  onTicketStatusUpdate,
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  // phase is local UI state — derived from loaded messages on first render
  const [phase, setPhase] = useState(() => derivePhase(messages));
  const lastTicketIdRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput('');
    setPhase('diagnosing');
    const userMsg = { role: 'user', content: userText };
    const newHistory = [...conversationHistory, userMsg];

    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setMessages(prev => [...prev, { role: 'agent', data: null }]); // typing placeholder
    setLoading(true);

    try {
      const data = await diagnoseIssue(newHistory);

      setConversationHistory([...newHistory, { role: 'assistant', content: JSON.stringify(data) }]);
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: 'agent', data };
        return updated;
      });

      setPhase(data.needs_escalation ? 'escalated' : 'resolving');

      const ticketId = Date.now();
      lastTicketIdRef.current = ticketId;
      onTicketCreated?.({
        id: ticketId,
        timestamp: new Date().toISOString(),
        raisedAt: new Date().toLocaleString(),
        userMessage: userText,
        diagnosis: data.diagnosis,
        severity: data.severity,
        category: data.category,
        status: data.needs_escalation ? 'escalated' : 'open',
        priority: data.escalation_ticket?.priority || null,
        ticket_id: data.escalation_ticket?.ticket_id || null,
        title: data.escalation_ticket?.title || userText.slice(0, 60),
        notes: '',
      });
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'agent',
          data: {
            diagnosis: 'Failed to connect to the AI agent.',
            severity: 'medium',
            category: 'Other',
            resolution_steps: [
              'Check that your VITE_ANTHROPIC_API_KEY is set in the .env file.',
              'Restart the dev server after adding the key.',
              err.message,
            ],
            needs_escalation: false,
            follow_up_question: null,
          },
        };
        return updated;
      });
      setPhase('resolving');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleResolve = () => {
    if (lastTicketIdRef.current) {
      onTicketStatusUpdate?.(lastTicketIdRef.current, 'resolved');
    }
    setMessages([]);
    setConversationHistory([]);
    setInput('');
    setPhase('idle');
    lastTicketIdRef.current = null;
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const hasAgentResponse = messages.some(m => m.role === 'agent' && m.data);

  return (
    <div className="chat-container">
      {messages.length > 0 && <PhaseStepper phase={phase} />}

      <div className="messages-area">
        {messages.length === 0 ? (
          <div className="welcome-screen">
            <div className="welcome-icon"><Zap size={32} /></div>
            <h2 className="welcome-title">How can I help you today?</h2>
            <p className="welcome-sub">
              Describe your IT issue and I'll diagnose it, walk you through fixes, and escalate if needed.
            </p>
            <div className="sample-prompts">
              <p className="sample-prompts-label">Quick start</p>
              <div className="sample-prompts-grid">
                {SAMPLE_PROMPTS.map((prompt, i) => (
                  <button key={i} className="sample-prompt-btn" onClick={() => sendMessage(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((msg, i) => (
              <Message key={i} message={msg} />
            ))}

            {loading && (
              <div className="typing-indicator">
                <div className="message-avatar avatar-agent">AI</div>
                <div className="typing-bubble">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            )}

            {!loading && hasAgentResponse && (
              <div className="action-buttons">
                <button className="action-btn action-btn-resolve" onClick={handleResolve}>
                  <CheckCircle size={16} />
                  Issue Resolved
                </button>
                <button
                  className="action-btn action-btn-escalate"
                  onClick={() => sendMessage('Please escalate this issue to L2 support.')}
                >
                  <ArrowUp size={16} />
                  Escalate to L2
                </button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="input-area">
        <div className="input-wrapper">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Describe your IT issue…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            title="Send (Enter)"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="input-hint">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
