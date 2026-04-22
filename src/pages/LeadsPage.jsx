import { useState, useMemo } from 'react';
import { Plus, Columns3, Table2, Filter, Upload } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { SOURCES } from '../data/constants';
import KanbanBoard from '../components/KanbanBoard';
import TableView from '../components/TableView';

export default function LeadsPage({ onOpenImport, onOpenDetail, onOpenAI, onOpenEdit, onAddLead }) {
  const { leads, deleteLead } = useLeads();
  const [view, setView] = useState('kanban');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLeads = useMemo(() => {
    let result = leads;
    if (sourceFilter !== 'All') {
      result = result.filter(l => l.source === sourceFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(l =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.service.toLowerCase().includes(q)
      );
    }
    return result;
  }, [leads, sourceFilter, searchQuery]);

  const handleDelete = (id) => {
    if (confirm('Delete this lead?')) deleteLead(id);
  };

  return (
    <>
      {/* Toolbar */}
      <div className="kanban-toolbar">
        <div className="view-toggle">
          <button
            className={view === 'kanban' ? 'active' : ''}
            onClick={() => setView('kanban')}
          >
            <Columns3 size={13} />
            Board
          </button>
          <button
            className={view === 'table' ? 'active' : ''}
            onClick={() => setView('table')}
          >
            <Table2 size={13} />
            Table
          </button>
        </div>

        <div className="filter-sep" />

        <Filter size={13} style={{ color: 'var(--text-dim)' }} />

        {/* Source filters */}
        <button
          className={`filter-chip ${sourceFilter === 'All' ? 'active' : ''}`}
          onClick={() => setSourceFilter('All')}
        >
          All
        </button>
        {SOURCES.map(src => (
          <button
            key={src}
            className={`filter-chip ${sourceFilter === src ? 'active' : ''}`}
            onClick={() => setSourceFilter(src)}
          >
            {src}
          </button>
        ))}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              padding: '5px 10px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              fontSize: 12,
              color: 'var(--text)',
              width: 160,
              outline: 'none',
            }}
          />
          <button className="btn btn-secondary btn-sm" onClick={onOpenImport}>
            <Upload size={14} />
            Import
          </button>
          <button className="btn btn-primary btn-sm" onClick={onAddLead}>
            <Plus size={14} />
            Add Lead
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="content no-pad" style={{ display: 'flex', flexDirection: 'column' }}>
        {view === 'kanban' ? (
          <KanbanBoard
            filteredLeads={filteredLeads}
            onEdit={onOpenEdit}
            onDelete={handleDelete}
            onAI={onOpenAI}
            onAdd={onAddLead}
          />
        ) : (
          <div style={{ padding: '0 28px 28px', flex: 1, overflow: 'auto' }}>
            <TableView
              filteredLeads={filteredLeads}
              onEdit={onOpenEdit}
              onDelete={handleDelete}
              onAI={onOpenAI}
            />
          </div>
        )}
      </div>
    </>
  );
}
