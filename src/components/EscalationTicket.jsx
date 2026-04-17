import { AlertTriangle, Ticket, Users, Clock, Tag, Download } from 'lucide-react';

const PRIORITY_CLASS = { P1: 'priority-P1', P2: 'priority-P2', P3: 'priority-P3', P4: 'priority-P4' };

function exportTicket(ticket) {
  const lines = [
    'IT HELPDESK — ESCALATION TICKET',
    '='.repeat(40),
    `Ticket ID:        ${ticket.ticket_id}`,
    `Priority:         ${ticket.priority}`,
    `Title:            ${ticket.title}`,
    `Affected System:  ${ticket.affected_system}`,
    `Assigned To:      ${ticket.recommended_team}`,
    '',
    'BUSINESS IMPACT',
    ticket.impact,
    '',
    'SYMPTOMS',
    ...ticket.symptoms.map(s => `  • ${s}`),
    '',
    'TROUBLESHOOTING DONE',
    ...ticket.troubleshooting_done.map(t => `  • ${t}`),
    '',
    ticket.notes ? `NOTES FOR L2/L3\n${ticket.notes}\n` : '',
    `Generated: ${new Date().toLocaleString()}`,
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ticket.ticket_id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function EscalationTicket({ ticket }) {
  if (!ticket) return null;

  return (
    <div className="escalation-ticket">
      <div className="ticket-header">
        <AlertTriangle size={16} color="#dc2626" />
        <span className="ticket-header-title">Escalation Ticket Generated</span>
        <span className={`priority-badge ${PRIORITY_CLASS[ticket.priority] || 'priority-P3'}`}>
          {ticket.priority}
        </span>
      </div>

      <div className="ticket-body">
        <div className="ticket-id-row">
          <Ticket size={14} color="#0F6E56" />
          <span className="ticket-id">{ticket.ticket_id}</span>
          <span className="ticket-title">{ticket.title}</span>
        </div>

        <div className="ticket-grid">
          <div className="ticket-field">
            <span className="field-label">Affected System</span>
            <span className="field-value">{ticket.affected_system}</span>
          </div>
          <div className="ticket-field">
            <span className="field-label">Assign To</span>
            <span className="field-value">
              <Users size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
              {ticket.recommended_team}
            </span>
          </div>
        </div>

        <div className="ticket-field">
          <span className="field-label">Business Impact</span>
          <span className="field-value">{ticket.impact}</span>
        </div>

        <div className="ticket-field">
          <span className="field-label">
            <Tag size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
            Symptoms
          </span>
          <ul className="ticket-list">
            {ticket.symptoms.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>

        <div className="ticket-field">
          <span className="field-label">
            <Clock size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
            Troubleshooting Done
          </span>
          <ul className="ticket-list">
            {ticket.troubleshooting_done.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>

        {ticket.notes && (
          <div className="ticket-field">
            <span className="field-label">Notes for L2/L3</span>
            <p className="ticket-notes">{ticket.notes}</p>
          </div>
        )}
      </div>

      <div className="ticket-footer">
        <button className="export-btn" onClick={() => exportTicket(ticket)}>
          <Download size={14} />
          Export Ticket
        </button>
      </div>
    </div>
  );
}
