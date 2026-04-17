import { useState, useCallback, useEffect } from 'react';
import { LayoutDashboard, MessageSquare, History, Zap } from 'lucide-react';
import Chat from './components/Chat';
import Dashboard from './components/Dashboard';
import HistoryDrawer from './components/HistoryDrawer';
import './App.css';

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState('chat');
  const [historyOpen, setHistoryOpen] = useState(false);

  // ── Persistent state — all three survive tab switches and page refresh ──
  const [tickets, setTickets] = useState(() => loadJSON('helpdesk_tickets', []));

  const [messages, setMessages] = useState(() => {
    const saved = loadJSON('helpdesk_messages', []);
    // Drop any loading placeholders that were saved mid-flight before a refresh
    return saved.filter(m => !(m.role === 'agent' && m.data === null));
  });

  const [conversationHistory, setConversationHistory] = useState(() =>
    loadJSON('helpdesk_conv_history', [])
  );

  // ── Sync to localStorage on every change ──
  useEffect(() => {
    localStorage.setItem('helpdesk_tickets', JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    // Never persist loading placeholders
    const safe = messages.filter(m => !(m.role === 'agent' && m.data === null));
    localStorage.setItem('helpdesk_messages', JSON.stringify(safe));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('helpdesk_conv_history', JSON.stringify(conversationHistory));
  }, [conversationHistory]);

  // ── Ticket helpers ──
  const addTicket = useCallback((ticket) => {
    setTickets(prev => [ticket, ...prev]);
  }, []);

  const updateTicketStatus = useCallback((id, status) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  }, []);

  // ── Clear everything ──
  const clearHistory = () => {
    setTickets([]);
    setMessages([]);
    setConversationHistory([]);
    localStorage.removeItem('helpdesk_tickets');
    localStorage.removeItem('helpdesk_messages');
    localStorage.removeItem('helpdesk_conv_history');
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="nav-brand">
          <div className="nav-logo"><Zap size={18} /></div>
          <span className="nav-brand-name">IT Helpdesk</span>
        </div>
        <div className="nav-status">
          <span className="status-dot" />
          <span className="status-label">Agent Online</span>
        </div>
        <div className="nav-actions">
          <button className="nav-icon-btn" onClick={() => setHistoryOpen(true)} title="Ticket History">
            <History size={18} />
          </button>
        </div>
      </header>

      <div className="main-layout">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            <button
              className={`sidebar-nav-item ${activeView === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveView('chat')}
            >
              <MessageSquare size={20} />
              <span>Chat</span>
            </button>
            <button
              className={`sidebar-nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveView('dashboard')}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>
          </nav>
          <div className="sidebar-footer">
            <span className="sidebar-powered-by">Powered by Claude AI</span>
          </div>
        </aside>

        {/*
          Both views are ALWAYS mounted — only CSS display changes.
          This prevents Chat from unmounting (and losing phase/loading state)
          when the user switches to the Dashboard tab and back.
        */}
        <main className="content-area">
          <div style={{
            display: activeView === 'chat' ? 'flex' : 'none',
            flex: 1, overflow: 'hidden', flexDirection: 'column',
          }}>
            <Chat
              messages={messages}
              setMessages={setMessages}
              conversationHistory={conversationHistory}
              setConversationHistory={setConversationHistory}
              onTicketCreated={addTicket}
              onTicketStatusUpdate={updateTicketStatus}
            />
          </div>
          <div style={{
            display: activeView === 'dashboard' ? 'flex' : 'none',
            flex: 1, overflow: 'hidden', flexDirection: 'column',
          }}>
            <Dashboard tickets={tickets} setTickets={setTickets} />
          </div>
        </main>
      </div>

      {historyOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setHistoryOpen(false)} />
          <HistoryDrawer tickets={tickets} onClose={() => setHistoryOpen(false)} />
        </>
      )}
    </div>
  );
}
