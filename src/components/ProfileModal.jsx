import { useState } from 'react';
import { X, User, Mail, Phone, Building2, Briefcase, FileSignature, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileModal({ onClose }) {
  const { profile, updateProfile } = useAuth();

  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    company: profile?.company || '',
    role: profile?.role || 'Admin',
    signature: profile?.signature || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile(form);
    setSaving(false);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <User size={15} />
            Edit Profile
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body">
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, marginTop: 0 }}>
              Your profile info is used as sender identity in follow-up emails.
            </p>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <User size={12} style={{ marginRight: 4 }} />
                  Full Name
                </label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Your full name"
                  value={form.full_name}
                  onChange={e => update('full_name', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <Mail size={12} style={{ marginRight: 4 }} />
                  Email
                </label>
                <input
                  className="form-input"
                  type="email"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="you@company.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <Phone size={12} style={{ marginRight: 4 }} />
                  Phone
                </label>
                <input
                  className="form-input"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={form.phone}
                  onChange={e => update('phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <Briefcase size={12} style={{ marginRight: 4 }} />
                  Role
                </label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Sales Manager"
                  value={form.role}
                  onChange={e => update('role', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <Building2 size={12} style={{ marginRight: 4 }} />
                Company / Agency Name
              </label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g. LeadFlow Agency"
                value={form.company}
                onChange={e => update('company', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FileSignature size={12} style={{ marginRight: 4 }} />
                Email Signature
              </label>
              <textarea
                className="form-textarea"
                placeholder="Best regards,&#10;Your Name&#10;Your Company | +91 98765 43210"
                value={form.signature}
                onChange={e => update('signature', e.target.value)}
                rows={4}
              />
              <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>
                Appended to AI-generated follow-up emails
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saved ? (
                <><Save size={14} /> Saved!</>
              ) : saving ? (
                <><span className="login-spinner" /> Saving...</>
              ) : (
                <><Save size={14} /> Save Profile</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
