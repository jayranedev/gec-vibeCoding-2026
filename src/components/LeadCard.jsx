import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Mail, Sparkles, Pencil, Trash2, GripVertical } from 'lucide-react';
import SourceBadge from './SourceBadge';

export default function LeadCard({ lead, onEdit, onDelete, onAI, isDragging }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: lead.id, data: { lead } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`lead-card ${isDragging ? 'dragging' : ''}`}
      {...attributes}
    >
      <div className="lead-card-top">
        <div>
          <div className="lead-name">{lead.name}</div>
        </div>
        <div {...listeners} style={{ cursor: 'grab', color: 'var(--text-dim)', padding: 2 }}>
          <GripVertical size={14} />
        </div>
      </div>

      <div className="lead-service">{lead.service}</div>
      
      <div className="lead-email">
        <Mail size={11} />
        {lead.email}
      </div>

      <div className="lead-meta">
        <SourceBadge source={lead.source} />
      </div>

      <div className="lead-actions">
        <button className="lead-action-btn ai" onClick={() => onAI(lead)} title="Generate AI Follow-up">
          <Sparkles size={12} />
          AI
        </button>
        <button className="lead-action-btn" onClick={() => onEdit(lead)} title="Edit">
          <Pencil size={12} />
          Edit
        </button>
        <button className="lead-action-btn" onClick={() => onDelete(lead.id)} title="Delete">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
