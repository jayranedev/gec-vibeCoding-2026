import { useState } from 'react';
import { X } from 'lucide-react';
import { SOURCES, SERVICES } from '../data/constants';
import { useLeads } from '../context/LeadContext';

export default function AddLeadModal({ onClose, editLead = null }) {
  const { addLead, updateLead } = useLeads();
  const isEdit = !!editLead;

  const [form, setForm] = useState({
    name: editLead?.name || '',
    email: editLead?.email || '',
    phone: editLead?.phone || '',
    source: editLead?.source || 'Google Ads',
    service: editLead?.service || 'Web Development',
    stage: editLead?.stage || 'New',
    notes: editLead?.notes || '',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (isEdit) {
      updateLead(editLead.id, form);
    } else {
      addLead(form);
    }
    onClose();
  };

  const update = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            {isEdit ? 'Edit Lead' : 'Add New Lead'}
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={form.name}
                  onChange={e => update('name', e.target.value)}
                />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="e.g. rahul@gmail.com"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                />
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="form-input"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={form.phone}
                  onChange={e => update('phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Source Channel</label>
                <select
                  className="form-select"
                  value={form.source}
                  onChange={e => update('source', e.target.value)}
                >
                  {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Service Interested In</label>
                <select
                  className="form-select"
                  value={form.service}
                  onChange={e => update('service', e.target.value)}
                >
                  {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {isEdit && (
                <div className="form-group">
                  <label className="form-label">Stage</label>
                  <select
                    className="form-select"
                    value={form.stage}
                    onChange={e => update('stage', e.target.value)}
                  >
                    {['New', 'Contacted', 'Qualified', 'Closed'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                className="form-textarea"
                placeholder="Any additional context about this lead..."
                value={form.notes}
                onChange={e => update('notes', e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Save Changes' : 'Add Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
