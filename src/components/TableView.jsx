import { Sparkles, Pencil, Trash2, Mail, Phone, ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import SourceBadge from './SourceBadge';
import EmptyState from './EmptyState';
import { useLeads } from '../context/LeadContext';
import { STAGES } from '../data/constants';

const stageColors = {
  'New': '#3b82f6',
  'Contacted': '#f59e0b',
  'Qualified': '#8b5cf6',
  'Closed': '#22c55e',
};

export default function TableView({ filteredLeads, onEdit, onDelete, onAI }) {
  const { updateStage } = useLeads();
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = [...filteredLeads].sort((a, b) => {
    const aVal = (a[sortKey] || '').toLowerCase();
    const bVal = (b[sortKey] || '').toLowerCase();
    return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  if (filteredLeads.length === 0) {
    return <EmptyState type="table" />;
  }

  return (
    <div style={{ overflow: 'auto', flex: 1 }}>
      <table className="data-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                Name <ArrowUpDown size={10} />
              </span>
            </th>
            <th>Email</th>
            <th>Phone</th>
            <th onClick={() => handleSort('source')} style={{ cursor: 'pointer' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                Source <ArrowUpDown size={10} />
              </span>
            </th>
            <th onClick={() => handleSort('service')} style={{ cursor: 'pointer' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                Service <ArrowUpDown size={10} />
              </span>
            </th>
            <th>Stage</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((lead, i) => (
            <tr key={lead.id} style={{ animationDelay: `${i * 0.02}s` }} className="animate-fade-up">
              <td>
                <span style={{ fontWeight: 600 }}>{lead.name}</span>
              </td>
              <td>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                  <Mail size={12} />{lead.email}
                </span>
              </td>
              <td>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                  <Phone size={12} />{lead.phone || '—'}
                </span>
              </td>
              <td><SourceBadge source={lead.source} /></td>
              <td style={{ color: 'var(--text-2)' }}>{lead.service}</td>
              <td>
                <select
                  className="inline-select"
                  value={lead.stage}
                  onChange={e => updateStage(lead.id, e.target.value)}
                >
                  {STAGES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </td>
              <td>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    className="lead-action-btn ai"
                    onClick={() => onAI(lead)}
                    title="AI Follow-up"
                    style={{ padding: '4px 8px' }}
                  >
                    <Sparkles size={12} />
                  </button>
                  <button
                    className="lead-action-btn"
                    onClick={() => onEdit(lead)}
                    title="Edit"
                    style={{ padding: '4px 8px' }}
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    className="lead-action-btn"
                    onClick={() => onDelete(lead.id)}
                    title="Delete"
                    style={{ padding: '4px 8px' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
