import { Users, Upload, FileSpreadsheet } from 'lucide-react';

export default function EmptyState({ type = 'leads', onAction }) {
  const configs = {
    leads: {
      icon: Users,
      title: 'No leads yet',
      description: 'Import a CSV or add your first lead to get started.',
      actionLabel: 'Add Lead',
    },
    column: {
      icon: Users,
      title: 'No leads in this stage',
      description: 'Drag leads here or add a new one.',
      actionLabel: null,
    },
    import: {
      icon: Upload,
      title: 'Import your leads',
      description: 'Upload a CSV or Excel file to bulk-import leads into your pipeline.',
      actionLabel: 'Choose File',
    },
    table: {
      icon: FileSpreadsheet,
      title: 'No leads match your filter',
      description: 'Try changing the source filter or add new leads.',
      actionLabel: null,
    },
  };

  const config = configs[type] || configs.leads;
  const Icon = config.icon;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      textAlign: 'center',
    }}>
      <div style={{
        width: 48, height: 48,
        borderRadius: 'var(--r-md)',
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        color: 'var(--text-dim)',
      }}>
        <Icon size={20} />
      </div>
      <h3 style={{
        fontFamily: 'var(--font-body)',
        fontSize: 14,
        fontWeight: 600,
        marginBottom: 4,
        color: 'var(--text)',
      }}>
        {config.title}
      </h3>
      <p style={{
        fontSize: 13,
        color: 'var(--text-muted)',
        margin: 0,
        maxWidth: 260,
        lineHeight: 1.5,
      }}>
        {config.description}
      </p>
      {config.actionLabel && onAction && (
        <button
          className="btn btn-primary btn-sm"
          style={{ marginTop: 16 }}
          onClick={onAction}
        >
          {config.actionLabel}
        </button>
      )}
    </div>
  );
}
