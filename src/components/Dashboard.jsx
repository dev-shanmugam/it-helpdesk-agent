import { useState, useEffect } from 'react';
import { BarChart2, ChevronUp, ChevronDown, X, Check } from 'lucide-react';

const CATEGORIES = ['Network', 'Software', 'Hardware', 'Access', 'Security', 'Performance', 'Other'];
const STATUS_OPTIONS = [
  { value: 'open',        label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved',    label: 'Resolved' },
];

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return null;
  return sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />;
}

function DetailPanel({ ticket, onClose, onStatusChange }) {
  const [statusConfirm, setStatusConfirm] = useState(false);

  // Reset confirmation when a different ticket is shown
  useEffect(() => { setStatusConfirm(false); }, [ticket.id]);

  const handleStatusChange = (e) => {
    onStatusChange(ticket.id, e.target.value);
    setStatusConfirm(true);
    setTimeout(() => setStatusConfirm(false), 2200);
  };

  const displayId  = ticket.ticket_id || `TKT-${String(ticket.id).slice(-4)}`;
  const raisedAt   = ticket.raisedAt  || new Date(ticket.timestamp).toLocaleString();
  const statusKey  = (ticket.status || 'open').replace(/\s+/g, '-');

  return (
    <div className="ticket-detail-panel" key={ticket.id}>
      {/* Header */}
      <div className="detail-panel-header">
        <div>
          <div className="detail-ticket-id">{displayId}</div>
          <div style={{ display: 'flex', gap: 7, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`detail-status-badge detail-status-${statusKey}`}>
              {ticket.status}
            </span>
            {ticket.priority && (
              <span className={`priority-badge priority-${ticket.priority}`}>
                {ticket.priority}
              </span>
            )}
          </div>
        </div>
        <button className="drawer-close" onClick={onClose} title="Close panel">
          <X size={16} />
        </button>
      </div>

      {/* Body */}
      <div className="detail-panel-body">

        {/* Status update */}
        <div className="detail-section">
          <div className="detail-section-label">Update Status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <select className="status-select" value={ticket.status || 'open'} onChange={handleStatusChange}>
              {STATUS_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            {statusConfirm && (
              <span className="status-confirm">
                <Check size={12} /> Status updated
              </span>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="detail-section">
          <div className="detail-section-label">Summary</div>
          <div className="detail-value">{ticket.title}</div>
        </div>

        {/* Category & Severity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="detail-section">
            <div className="detail-section-label">Category</div>
            <div className="detail-value">{ticket.category || '—'}</div>
          </div>
          <div className="detail-section">
            <div className="detail-section-label">Severity</div>
            {ticket.severity
              ? <span className={`severity-badge severity-${ticket.severity}`}>{ticket.severity.toUpperCase()}</span>
              : <span className="detail-value">—</span>
            }
          </div>
        </div>

        {/* Raised At */}
        <div className="detail-section">
          <div className="detail-section-label">Raised At</div>
          <div className="detail-value">{raisedAt}</div>
        </div>

        {/* Assigned Team */}
        {ticket.recommended_team && (
          <div className="detail-section">
            <div className="detail-section-label">Assigned Team</div>
            <div className="detail-value">{ticket.recommended_team}</div>
          </div>
        )}

        {/* Business Impact */}
        {ticket.impact && (
          <div className="detail-section">
            <div className="detail-section-label">Business Impact</div>
            <div className="detail-value">{ticket.impact}</div>
          </div>
        )}

        {/* Diagnosis */}
        {ticket.diagnosis && (
          <div className="detail-section">
            <div className="detail-section-label">Diagnosis</div>
            <div className="detail-value">{ticket.diagnosis}</div>
          </div>
        )}

        {/* Notes */}
        {ticket.notes && (
          <div className="detail-section">
            <div className="detail-section-label">Notes</div>
            <div className="detail-value detail-notes">{ticket.notes}</div>
          </div>
        )}

        {/* Troubleshooting Done */}
        {ticket.troubleshooting_done?.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-label">Troubleshooting Done</div>
            <ol className="detail-numbered-list">
              {ticket.troubleshooting_done.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {/* Symptoms */}
        {ticket.symptoms?.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-label">Symptoms</div>
            <ol className="detail-numbered-list">
              {ticket.symptoms.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        )}

      </div>
    </div>
  );
}

export default function Dashboard({ tickets, setTickets }) {
  const [sortField, setSortField] = useState('timestamp');
  const [sortDir,   setSortDir]   = useState('desc');
  const [selectedId, setSelectedId] = useState(null);

  const selectedTicket = tickets.find(t => t.id === selectedId) ?? null;

  // Deselect if the ticket was removed (e.g. Clear History)
  useEffect(() => {
    if (selectedId && !tickets.find(t => t.id === selectedId)) setSelectedId(null);
  }, [tickets, selectedId]);

  const total     = tickets.length;
  const open      = tickets.filter(t => t.status === 'open').length;
  const escalated = tickets.filter(t => t.status === 'escalated').length;
  const resolved  = tickets.filter(t => t.status === 'resolved').length;

  const categoryCounts = CATEGORIES.map(cat => ({
    cat,
    count: tickets.filter(t => t.category === cat).length,
  }));
  const maxCount = Math.max(...categoryCounts.map(c => c.count), 1);

  const sortedTickets = [...tickets].sort((a, b) => {
    let va = a[sortField], vb = b[sortField];
    if (sortField === 'timestamp') { va = new Date(va); vb = new Date(vb); }
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const handleStatusChange = (id, status) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const closeTicket = (id, e) => {
    e.stopPropagation();
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'resolved' } : t));
  };

  const toggleSelect = (id) => setSelectedId(prev => prev === id ? null : id);

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Analytics Dashboard</h1>

      {/* Metric tiles */}
      <div className="metric-tiles">
        <div className="metric-tile accent-total">
          <span className="metric-label">Total Tickets</span>
          <span className="metric-value">{total}</span>
          <span className="metric-sub">All sessions</span>
        </div>
        <div className="metric-tile accent-open">
          <span className="metric-label">Open</span>
          <span className="metric-value">{open}</span>
          <span className="metric-sub">Pending resolution</span>
        </div>
        <div className="metric-tile accent-escalated">
          <span className="metric-label">Escalated</span>
          <span className="metric-value">{escalated}</span>
          <span className="metric-sub">Sent to L2/L3</span>
        </div>
        <div className="metric-tile accent-resolved">
          <span className="metric-label">Resolved</span>
          <span className="metric-value">{resolved}</span>
          <span className="metric-sub">Closed by user</span>
        </div>
      </div>

      {/* Charts row */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="dashboard-card-title">
            <BarChart2 size={14} />
            Category Breakdown
          </div>
          {total === 0 ? (
            <div className="dashboard-empty">No data yet</div>
          ) : (
            <div className="bar-chart">
              {categoryCounts.map(({ cat, count }) => (
                <div key={cat} className="bar-row">
                  <span className="bar-label">{cat}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / maxCount) * 100}%` }} />
                  </div>
                  <span className="bar-count">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ticket log card — contains table + detail panel side by side */}
        <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="ticket-log-layout">

            {/* Left: table */}
            <div className={`ticket-log-table-section${selectedTicket ? ' panel-open' : ''}`}>
              <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid #f3f4f6' }}>
                <div className="dashboard-card-title" style={{ marginBottom: 0 }}>Ticket Log</div>
              </div>

              {total === 0 ? (
                <div className="dashboard-empty">
                  <span>No tickets yet</span>
                  <span style={{ fontSize: 12 }}>Start a chat session to generate tickets</span>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="ticket-table">
                    <thead>
                      <tr>
                        <th onClick={() => toggleSort('ticket_id')}>
                          Ticket ID <SortIcon field="ticket_id" sortField={sortField} sortDir={sortDir} />
                        </th>
                        <th onClick={() => toggleSort('title')}>
                          Summary <SortIcon field="title" sortField={sortField} sortDir={sortDir} />
                        </th>
                        <th onClick={() => toggleSort('category')}>
                          Category <SortIcon field="category" sortField={sortField} sortDir={sortDir} />
                        </th>
                        <th onClick={() => toggleSort('priority')}>
                          Priority <SortIcon field="priority" sortField={sortField} sortDir={sortDir} />
                        </th>
                        <th onClick={() => toggleSort('status')}>
                          Status <SortIcon field="status" sortField={sortField} sortDir={sortDir} />
                        </th>
                        <th onClick={() => toggleSort('timestamp')}>
                          Raised At <SortIcon field="timestamp" sortField={sortField} sortDir={sortDir} />
                        </th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedTickets.map(t => {
                        const isSelected = selectedId === t.id;
                        const statusKey  = (t.status || 'open').replace(/\s+/g, '-');
                        return (
                          <tr
                            key={t.id}
                            className={`ticket-row${isSelected ? ' ticket-row-selected' : ''}`}
                            onClick={() => toggleSelect(t.id)}
                          >
                            <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0F6E56' }}>
                              {t.ticket_id || `TKT-${String(t.id).slice(-4)}`}
                            </td>
                            <td className="td-summary">
                              {(t.title || '').slice(0, 38)}{(t.title || '').length > 38 ? '…' : ''}
                            </td>
                            <td>{t.category}</td>
                            <td>
                              {t.priority
                                ? <span className={`priority-badge priority-${t.priority}`}>{t.priority}</span>
                                : <span style={{ color: '#d1d5db' }}>—</span>
                              }
                            </td>
                            <td>
                              <span className={`status-pill status-${statusKey}`}>{t.status}</span>
                            </td>
                            <td style={{ whiteSpace: 'nowrap', color: '#6b7280', fontSize: 12 }}>
                              {t.raisedAt || new Date(t.timestamp).toLocaleString()}
                            </td>
                            {/* Stop row-click propagation for the action cell */}
                            <td onClick={e => e.stopPropagation()}>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <button
                                  className="tbl-btn tbl-btn-view"
                                  onClick={() => toggleSelect(t.id)}
                                >
                                  {isSelected ? 'Hide' : 'View'}
                                </button>
                                <button
                                  className="tbl-btn tbl-btn-close"
                                  onClick={(e) => closeTicket(t.id, e)}
                                  disabled={t.status === 'resolved'}
                                  title="Mark as Resolved"
                                >
                                  Close
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right: detail panel or empty state */}
            {selectedTicket ? (
              <DetailPanel
                key={selectedTicket.id}
                ticket={selectedTicket}
                onClose={() => setSelectedId(null)}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <div className="ticket-detail-panel ticket-detail-empty">
                <span>Select a ticket to view details</span>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
