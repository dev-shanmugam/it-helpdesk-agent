import { X, Ticket } from 'lucide-react';

const STRIPE_CLASS = { P1: 'stripe-P1', P2: 'stripe-P2', P3: 'stripe-P3', P4: 'stripe-P4' };

export default function HistoryDrawer({ tickets, onClose }) {
  return (
    <div className="history-drawer">
      <div className="drawer-header">
        <span className="drawer-title">Ticket History</span>
        <button className="drawer-close" onClick={onClose} title="Close">
          <X size={16} />
        </button>
      </div>
      <div className="drawer-content">
        {tickets.length === 0 ? (
          <div className="drawer-empty">
            <Ticket size={32} style={{ opacity: 0.25 }} />
            <span>No tickets yet</span>
            <span style={{ fontSize: 12 }}>Resolved or escalated issues appear here</span>
          </div>
        ) : (
          tickets.map(t => (
            <div key={t.id} className="history-ticket-card">
              <div className={`history-ticket-stripe ${STRIPE_CLASS[t.priority] || 'stripe-none'}`} />
              <div className="history-ticket-body">
                <div className="history-ticket-row1">
                  <span className="history-ticket-id">
                    {t.ticket_id || `TKT-${String(t.id).slice(-4)}`}
                  </span>
                  <span className={`status-pill status-${t.status}`}>{t.status}</span>
                </div>
                <div className="history-ticket-title">{t.title}</div>
                <div className="history-ticket-meta">
                  {t.category} · {t.severity} · {new Date(t.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
