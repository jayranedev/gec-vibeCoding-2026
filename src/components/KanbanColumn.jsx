import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import LeadCard from './LeadCard';
import EmptyState from './EmptyState';

const stageColors = {
  'New': '#3b82f6',
  'Contacted': '#f59e0b',
  'Qualified': '#8b5cf6',
  'Closed': '#22c55e',
};

export default function KanbanColumn({ stage, leads, onEdit, onDelete, onAI, onAdd, activeId }) {
  const { isOver, setNodeRef } = useDroppable({ id: stage });

  const leadIds = leads.map(l => l.id);

  return (
    <div
      ref={setNodeRef}
      className={`kanban-col ${isOver ? 'drag-over' : ''}`}
    >
      <div className="kanban-col-header">
        <span
          className="col-bullet"
          style={{ background: stageColors[stage] }}
        />
        <span className="col-title">{stage}</span>
        <span className="col-count">{leads.length}</span>
        <div className="col-actions">
          <button className="icon-btn" onClick={() => onAdd(stage)} title={`Add lead to ${stage}`}>
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="kanban-col-body hide-scroll">
        <SortableContext items={leadIds} strategy={verticalListSortingStrategy}>
          {leads.length === 0 ? (
            <EmptyState type="column" />
          ) : (
            leads.map(lead => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onEdit={onEdit}
                onDelete={onDelete}
                onAI={onAI}
                isDragging={activeId === lead.id}
              />
            ))
          )}
        </SortableContext>
      </div>

      <div className="kanban-col-footer">
        <button className="add-card-btn" onClick={() => onAdd(stage)}>
          <Plus size={12} />
          Add lead
        </button>
      </div>
    </div>
  );
}
