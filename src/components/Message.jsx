import { useState } from 'react';
import { User, CheckCircle, AlertCircle, ChevronDown, ChevronUp, Wifi, Monitor, HardDrive, Lock, Shield, Zap, HelpCircle } from 'lucide-react';
import EscalationTicket from './EscalationTicket';

const CATEGORY_ICONS = {
  Network:     Wifi,
  Software:    Monitor,
  Hardware:    HardDrive,
  Access:      Lock,
  Security:    Shield,
  Performance: Zap,
  Other:       HelpCircle,
};

export default function Message({ message }) {
  const [showSteps, setShowSteps] = useState(true);

  if (message.role === 'user') {
    return (
      <div className="message message-user">
        <div className="message-avatar avatar-user">
          <User size={16} />
        </div>
        <div className="message-bubble bubble-user">
          <p>{message.content}</p>
        </div>
      </div>
    );
  }

  const data = message.data;
  if (!data) return null;

  const CategoryIcon = CATEGORY_ICONS[data.category] || HelpCircle;

  return (
    <div className="message message-agent">
      <div className="message-avatar avatar-agent">AI</div>
      <div className="message-content-wrapper">

        <div className="diagnosis-card">
          <div className="diagnosis-header">
            <span className="diagnosis-label">Diagnosis</span>
            <div className="diagnosis-badges">
              <span className={`severity-badge severity-${data.severity}`}>
                {data.severity?.toUpperCase()}
              </span>
              <span className="category-badge">
                <CategoryIcon size={11} />
                {data.category}
              </span>
            </div>
          </div>
          <p className="diagnosis-text">{data.diagnosis}</p>
        </div>

        {data.resolution_steps?.length > 0 && (
          <div className="steps-card">
            <button className="steps-toggle" onClick={() => setShowSteps(s => !s)}>
              <div className="steps-toggle-left">
                <CheckCircle size={15} color="#0F6E56" />
                <span>Resolution Steps ({data.resolution_steps.length})</span>
              </div>
              {showSteps ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {showSteps && (
              <ol className="steps-list">
                {data.resolution_steps.map((step, i) => (
                  <li key={i} className="step-item">
                    <span className="step-number">{i + 1}</span>
                    <span className="step-text">{step.replace(/^Step \d+:\s*/i, '')}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        {data.follow_up_question && (
          <div className="followup-card">
            <AlertCircle size={14} color="#1d4ed8" style={{ flexShrink: 0, marginTop: 2 }} />
            <p>{data.follow_up_question}</p>
          </div>
        )}

        {data.needs_escalation && <EscalationTicket ticket={data.escalation_ticket} />}
      </div>
    </div>
  );
}
