import { useState, useEffect } from 'react';
import { X, Copy, Check, Sparkles, Send, RefreshCw, Mail, MessageSquare, Clock, Reply } from 'lucide-react';
import { generateFollowUp, generateSubject, TONES } from '../services/ai';
import { sendEmail, getEmailsForLead, buildEmailContext } from '../services/email';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadContext';

export default function AIModal({ lead, onClose }) {
  const { profile } = useAuth();
  const { addActivity, showToast } = useLeads();
  const [tone, setTone] = useState('professional');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [emailHistory, setEmailHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [sending, setSending] = useState(false);

  // Load email history for this lead
  useEffect(() => {
    (async () => {
      const emails = await getEmailsForLead(lead.id);
      setEmailHistory(emails || []);
    })();
  }, [lead.id]);

  const emailContext = buildEmailContext(emailHistory);
  const isFollowUp = emailHistory.length > 0;

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    setCopied(false);
    try {
      const res = await generateFollowUp(lead, tone, {
        emailHistory: emailContext,
        senderProfile: profile,
      });
      setResult(res);
    } catch (err) {
      setResult({ message: 'Failed to generate. Please try again.', source: 'error' });
    }
    setLoading(false);
  };

  const handleCopy = async () => {
    if (result?.message) {
      await navigator.clipboard.writeText(result.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendAndTrack = async () => {
    if (!result?.message) return;
    setSending(true);

    const subject = generateSubject(lead, isFollowUp);

    // Save email to tracking DB
    const trackedEmail = await sendEmail({
      leadId: lead.id,
      leadEmail: lead.email,
      leadName: lead.name,
      subject,
      body: result.message,
      tone,
      userId: profile?.id,
      userName: profile?.full_name,
    });

    // Log activity
    addActivity(lead.id, 'email_sent', `Follow-up email sent to ${lead.email}`);

    // Open mailto
    const mailBody = encodeURIComponent(result.message);
    const mailSubject = encodeURIComponent(subject);
    window.open(`mailto:${lead.email}?subject=${mailSubject}&body=${mailBody}`);

    showToast(`Email tracked & sent to ${lead.name}`);
    
    // Trigger notification
    if (window.__leadflow_notify) {
      window.__leadflow_notify('email_sent', `Follow-up sent to ${lead.name}`, `To: ${lead.email}`);
    }
    
    setSending(false);

    // Refresh email history
    const emails = await getEmailsForLead(lead.id);
    setEmailHistory(emails || []);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal wide" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <span className="ai-sparkle"><Sparkles size={11} /></span>
            {isFollowUp ? 'Generate Follow-up' : 'Generate First Outreach'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {emailHistory.length > 0 && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setShowHistory(!showHistory)}
                style={{ fontSize: 11 }}
              >
                <MessageSquare size={12} />
                {emailHistory.length} prior email{emailHistory.length > 1 ? 's' : ''}
              </button>
            )}
            <button className="icon-btn" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {/* Lead context */}
          <div className="ai-context">
            <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>
              {lead.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>{lead.name}</span>
              <span style={{ color: 'var(--text-dim)', margin: '0 6px' }}>·</span>
              <span>{lead.service}</span>
              <span style={{ color: 'var(--text-dim)', margin: '0 6px' }}>·</span>
              <span>{lead.source}</span>
            </div>
            <span className="badge" style={{ fontSize: 10 }}>
              <Mail size={10} />
              {lead.email}
            </span>
          </div>

          {/* Email history panel */}
          {showHistory && emailHistory.length > 0 && (
            <div className="email-history-panel animate-fade-up">
              <div className="email-history-title">
                <MessageSquare size={12} />
                Conversation History
                <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}>
                  — AI will reference these when generating
                </span>
              </div>
              {emailHistory.map((email, i) => (
                <div key={email.id || i} className="email-history-item">
                  <div className="email-history-meta">
                    <Send size={10} />
                    <span>You → {lead.name.split(' ')[0]}</span>
                    <span className="mono" style={{ fontSize: 10, color: 'var(--text-dim)' }}>
                      {new Date(email.sent_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                    <span className={`email-status-badge ${email.status}`}>
                      {email.status === 'replied' ? '↩ Replied' : '✓ Sent'}
                    </span>
                  </div>
                  <div className="email-history-body">{email.body?.slice(0, 120)}...</div>
                  {email.status === 'replied' && email.reply_text && (
                    <div className="email-reply-block">
                      <div className="email-history-meta">
                        <Reply size={10} />
                        <span>{lead.name.split(' ')[0]} replied</span>
                        <span className="mono" style={{ fontSize: 10, color: 'var(--text-dim)' }}>
                          {email.replied_at && new Date(email.replied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      <div className="email-history-body">{email.reply_text?.slice(0, 120)}...</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Follow-up context indicator */}
          {isFollowUp && !showHistory && (
            <div className="ai-followup-badge animate-fade-up">
              <Clock size={12} />
              <span>
                This is follow-up #{emailHistory.length + 1}.
                AI will reference {emailHistory.length} prior email{emailHistory.length > 1 ? 's' : ''}
                {emailHistory.some(e => e.status === 'replied') && ' including lead replies'}.
              </span>
            </div>
          )}

          {/* Sender identity */}
          {profile?.full_name && (
            <div className="ai-sender-info">
              Sending as <strong>{profile.full_name}</strong>
              {profile.company && <> from <strong>{profile.company}</strong></>}
            </div>
          )}

          {/* Tone picker */}
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: 8 }}>
              Select Tone
            </label>
            <div className="ai-tone-picker">
              {TONES.map(t => (
                <button
                  key={t.id}
                  className={`ai-tone ${tone === t.id ? 'active' : ''}`}
                  onClick={() => setTone(t.id)}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          {!result && !loading && (
            <button
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: 16 }}
              onClick={handleGenerate}
            >
              <Sparkles size={14} />
              {isFollowUp ? 'Generate Context-Aware Follow-up' : 'Generate First Outreach'}
            </button>
          )}

          {/* Loading state */}
          {loading && (
            <div className="ai-output">
              <div className="ai-shimmer-line" style={{ width: '90%' }} />
              <div className="ai-shimmer-line" style={{ width: '75%' }} />
              <div className="ai-shimmer-line" style={{ width: '85%' }} />
              <div className="ai-shimmer-line" style={{ width: '60%' }} />
              <div className="ai-shimmer-line" style={{ width: '70%' }} />
              <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <RefreshCw size={12} className="animate-pulse" />
                {isFollowUp ? 'Analyzing conversation history...' : 'Generating with AI...'}
              </div>
            </div>
          )}

          {/* Result */}
          {result && !loading && (
            <>
              <div className="ai-output">
                {result.message}
              </div>
              {result.source !== 'error' && (
                <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="mono">Powered by {result.model}</span>
                  {result.isFollowUp && (
                    <span className="badge" style={{ fontSize: 9, padding: '1px 6px' }}>
                      Context-aware
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="modal-footer">
          <div style={{ display: 'flex', gap: 8 }}>
            {result && (
              <button className="btn btn-ghost btn-sm" onClick={handleGenerate}>
                <RefreshCw size={12} />
                Regenerate
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={onClose}>Close</button>
            {result && result.source !== 'error' && (
              <>
                <button className="btn btn-secondary" onClick={handleCopy}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleSendAndTrack}
                  disabled={sending}
                >
                  {sending ? (
                    <><span className="login-spinner" /> Sending...</>
                  ) : (
                    <><Send size={14} /> Send & Track</>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
