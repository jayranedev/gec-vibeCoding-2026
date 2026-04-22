import { useState, useEffect } from 'react';
import { X, Mail, Phone, Calendar, Send, Reply, MessageSquare, Sparkles, Check } from 'lucide-react';
import SourceBadge from './SourceBadge';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { STAGES } from '../data/constants';
import { getEmailsForLead, recordReply } from '../services/email';

const stageColors = {
  'New': '#3b82f6',
  'Contacted': '#f59e0b',
  'Qualified': '#8b5cf6',
  'Closed': '#22c55e',
};

export default function LeadDetail({ lead, onClose, onEdit, onAI }) {
  const { getLeadActivities, updateStage, showToast } = useLeads();
  const { profile } = useAuth();
  const activities = getLeadActivities(lead.id);
  const [emails, setEmails] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [tab, setTab] = useState('details');

  useEffect(() => {
    (async () => {
      const data = await getEmailsForLead(lead.id);
      setEmails(data || []);
    })();
  }, [lead.id]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit',
    });
  };

  const handleRecordReply = async (emailId) => {
    if (!replyText.trim()) return;
    await recordReply(emailId, replyText.trim());
    showToast(`Reply from ${lead.name} recorded`);
    
    // Trigger notification
    if (window.__leadflow_notify) {
      window.__leadflow_notify('reply', `${lead.name} replied to your follow-up`, replyText.trim().slice(0, 100));
    }
    
    setReplyingTo(null);
    setReplyText('');
    // Refresh emails
    const data = await getEmailsForLead(lead.id);
    setEmails(data || []);
  };

  return (
    <div className="detail-drawer">
      <div className="detail-drawer-header">
        <h3 style={{ fontSize: 15, fontWeight: 600 }}>{lead.name}</h3>
        <button className="icon-btn" onClick={onClose}><X size={16} /></button>
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <button
          className={`detail-tab ${tab === 'details' ? 'active' : ''}`}
          onClick={() => setTab('details')}
        >
          Details
        </button>
        <button
          className={`detail-tab ${tab === 'emails' ? 'active' : ''}`}
          onClick={() => setTab('emails')}
        >
          <Mail size={12} />
          Emails
          {emails.length > 0 && (
            <span className="detail-tab-count">{emails.length}</span>
          )}
        </button>
        <button
          className={`detail-tab ${tab === 'activity' ? 'active' : ''}`}
          onClick={() => setTab('activity')}
        >
          Activity
        </button>
      </div>

      <div className="detail-drawer-body">
        {tab === 'details' && (
          <>
            {/* Contact info */}
            <div className="detail-section">
              <div className="detail-section-title">Contact</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-2)' }}>
                  <Mail size={14} style={{ color: 'var(--text-dim)' }} />
                  {lead.email}
                </div>
                {lead.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-2)' }}>
                    <Phone size={14} style={{ color: 'var(--text-dim)' }} />
                    {lead.phone}
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="detail-section">
              <div className="detail-section-title">Details</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Source</span>
                  <SourceBadge source={lead.source} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Service</span>
                  <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{lead.service}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Stage</span>
                  <select
                    className="inline-select"
                    value={lead.stage}
                    onChange={e => updateStage(lead.id, e.target.value)}
                  >
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Created</span>
                  <span style={{ fontSize: 12, color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>
                    {formatDate(lead.created_at)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Emails Sent</span>
                  <span style={{ fontSize: 12, color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>
                    {emails.length}
                  </span>
                </div>
                {emails.some(e => e.status === 'replied') && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Replies</span>
                    <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                      {emails.filter(e => e.status === 'replied').length}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            {lead.notes && (
              <div className="detail-section">
                <div className="detail-section-title">Notes</div>
                <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5, margin: 0 }}>
                  {lead.notes}
                </p>
              </div>
            )}
          </>
        )}

        {tab === 'emails' && (
          <div className="detail-section">
            <div className="detail-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Email Thread</span>
              <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400, fontSize: 11, color: 'var(--text-dim)' }}>
                {lead.email}
              </span>
            </div>

            {emails.length === 0 ? (
              <div className="email-empty-state">
                <Mail size={24} style={{ color: 'var(--text-dim)', marginBottom: 8 }} />
                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 12px' }}>
                  No emails sent yet
                </p>
                {onAI && (
                  <button className="btn btn-primary btn-sm" onClick={() => onAI(lead)}>
                    <Sparkles size={12} />
                    Generate First Email
                  </button>
                )}
              </div>
            ) : (
              <div className="email-thread">
                {emails.map((email, i) => (
                  <div key={email.id || i} className="email-thread-item">
                    {/* Sent email */}
                    <div className="email-thread-sent">
                      <div className="email-thread-header">
                        <div className="email-thread-avatar sent">
                          <Send size={10} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 600, fontSize: 12 }}>
                            {profile?.full_name || 'You'}
                          </span>
                          <span style={{ color: 'var(--text-dim)', fontSize: 11, marginLeft: 6 }}>
                            → {lead.email}
                          </span>
                        </div>
                        <span className="mono" style={{ fontSize: 10, color: 'var(--text-dim)' }}>
                          {formatDate(email.sent_at)} · {formatTime(email.sent_at)}
                        </span>
                      </div>
                      {email.subject && (
                        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-2)' }}>
                          {email.subject}
                        </div>
                      )}
                      <div className="email-thread-body">{email.body}</div>
                      <div className="email-thread-meta">
                        <span className={`email-status-badge ${email.status}`}>
                          {email.status === 'replied' ? '↩ Replied' : '✓ Sent'}
                        </span>
                        <span className="badge" style={{ fontSize: 9 }}>{email.tone}</span>
                      </div>
                    </div>

                    {/* Reply */}
                    {email.status === 'replied' && email.reply_text && (
                      <div className="email-thread-reply">
                        <div className="email-thread-header">
                          <div className="email-thread-avatar reply">
                            <Reply size={10} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <span style={{ fontWeight: 600, fontSize: 12 }}>
                              {lead.name}
                            </span>
                            <span style={{ color: 'var(--text-dim)', fontSize: 11, marginLeft: 6 }}>
                              replied
                            </span>
                          </div>
                          <span className="mono" style={{ fontSize: 10, color: 'var(--text-dim)' }}>
                            {email.replied_at && `${formatDate(email.replied_at)} · ${formatTime(email.replied_at)}`}
                          </span>
                        </div>
                        <div className="email-thread-body">{email.reply_text}</div>
                      </div>
                    )}

                    {/* Record reply button / form */}
                    {email.status === 'sent' && (
                      <>
                        {replyingTo === email.id ? (
                          <div className="email-reply-form animate-fade-up">
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Reply size={10} />
                              Record reply from {lead.name} ({lead.email})
                            </div>
                            <textarea
                              className="form-textarea"
                              placeholder={`Paste ${lead.name.split(' ')[0]}'s reply here...`}
                              value={replyText}
                              onChange={e => setReplyText(e.target.value)}
                              rows={3}
                              autoFocus
                            />
                            <div style={{ display: 'flex', gap: 6, marginTop: 6, justifyContent: 'flex-end' }}>
                              <button className="btn btn-ghost btn-sm" onClick={() => { setReplyingTo(null); setReplyText(''); }}>
                                Cancel
                              </button>
                              <button className="btn btn-primary btn-sm" onClick={() => handleRecordReply(email.id)}>
                                <Check size={12} />
                                Save Reply
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            className="email-record-reply-btn"
                            onClick={() => setReplyingTo(email.id)}
                          >
                            <Reply size={11} />
                            Record Reply from {lead.name.split(' ')[0]}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {emails.length > 0 && onAI && (
              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 16 }}
                onClick={() => onAI(lead)}
              >
                <Sparkles size={14} />
                Generate Next Follow-up
              </button>
            )}
          </div>
        )}

        {tab === 'activity' && (
          <div className="detail-section">
            <div className="detail-section-title">Activity Timeline</div>
            {activities.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>No activity recorded yet.</p>
            ) : (
              activities.slice(0, 20).map(act => (
                <div key={act.id} className="activity-item">
                  <span className="activity-dot" style={{
                    background: act.type === 'status_change' ? 'var(--accent)' :
                                act.type === 'created' ? 'var(--success)' :
                                act.type === 'email_sent' ? '#8b5cf6' : 'var(--text-dim)',
                  }} />
                  <div style={{ flex: 1, color: 'var(--text-2)' }}>
                    {act.content}
                  </div>
                  <span className="activity-time">
                    {formatTime(act.created_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => onEdit(lead)}>
          Edit Lead
        </button>
        {onAI && (
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => onAI(lead)}>
            <Sparkles size={14} />
            AI Follow-up
          </button>
        )}
      </div>
    </div>
  );
}
