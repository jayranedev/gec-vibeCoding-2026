import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { useLeads } from '../context/LeadContext';
import { STAGES } from '../data/constants';
import KanbanColumn from './KanbanColumn';

export default function KanbanBoard({ filteredLeads, onEdit, onDelete, onAI, onAdd }) {
  const { updateStage } = useLeads();
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const getLeadsByStage = (stage) => {
    return filteredLeads.filter(l => l.stage === stage);
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const leadId = active.id;
    let targetStage = null;

    // Check if dropped on a column
    if (STAGES.includes(over.id)) {
      targetStage = over.id;
    } else {
      // Dropped on another card — find its stage
      const targetLead = filteredLeads.find(l => l.id === over.id);
      if (targetLead) {
        targetStage = targetLead.stage;
      }
    }

    if (targetStage) {
      updateStage(leadId, targetStage);
    }
  };

  const handleDragOver = (event) => {
    // Could add preview logic here
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <div className="kanban">
        {STAGES.map(stage => (
          <KanbanColumn
            key={stage}
            stage={stage}
            leads={getLeadsByStage(stage)}
            onEdit={onEdit}
            onDelete={onDelete}
            onAI={onAI}
            onAdd={onAdd}
            activeId={activeId}
          />
        ))}
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="lead-card" style={{
            opacity: 0.9,
            transform: 'rotate(2deg)',
            boxShadow: 'var(--shadow-lg)',
            cursor: 'grabbing',
            width: 272,
          }}>
            {(() => {
              const lead = filteredLeads.find(l => l.id === activeId);
              if (!lead) return null;
              return (
                <>
                  <div className="lead-name">{lead.name}</div>
                  <div className="lead-service">{lead.service}</div>
                </>
              );
            })()}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
