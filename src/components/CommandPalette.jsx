import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Plus, Upload, Sparkles, Users, Settings, Columns3, Moon, Sun, X } from 'lucide-react';
import { useLeads } from '../context/LeadContext';

export default function CommandPalette({ onClose, onAction }) {
  const { leads } = useLeads();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const commands = useMemo(() => [
    { id: 'add-lead', label: 'Add New Lead', icon: Plus, section: 'Actions', action: 'addLead' },
    { id: 'import', label: 'Import Leads (CSV/Excel)', icon: Upload, section: 'Actions', action: 'import' },
    { id: 'dashboard', label: 'Go to Dashboard', icon: Columns3, section: 'Navigation', action: 'nav:dashboard' },
    { id: 'leads', label: 'Go to Leads', icon: Users, section: 'Navigation', action: 'nav:leads' },
    { id: 'settings', label: 'Go to Settings', icon: Settings, section: 'Navigation', action: 'nav:settings' },
    { id: 'theme', label: 'Toggle Dark Mode', icon: Moon, section: 'Preferences', action: 'toggleTheme' },
  ], []);

  // Search leads + commands
  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;
    const q = query.toLowerCase();
    return commands.filter(c => c.label.toLowerCase().includes(q));
  }, [query, commands]);

  const filteredLeads = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase();
    return leads
      .filter(l => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q))
      .slice(0, 5);
  }, [query, leads]);

  const handleSelect = (action) => {
    onAction(action);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{ alignItems: 'flex-start', paddingTop: '15vh' }}
    >
      <div
        className="modal"
        onClick={e => e.stopPropagation()}
        style={{
          width: 520,
          borderRadius: 'var(--r-lg)',
          maxHeight: 420,
        }}
      >
        {/* Search bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
        }}>
          <Search size={16} style={{ color: 'var(--text-dim)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands or leads..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 14,
              color: 'var(--text)',
            }}
          />
          <span style={{
            fontSize: 11,
            color: 'var(--text-dim)',
            border: '1px solid var(--border)',
            padding: '1px 6px',
            borderRadius: 4,
            fontFamily: 'var(--font-mono)',
          }}>
            ESC
          </span>
        </div>

        {/* Results */}
        <div style={{ overflow: 'auto', maxHeight: 340, padding: '6px 0' }}>
          {/* Lead results */}
          {filteredLeads.length > 0 && (
            <>
              <div style={{
                padding: '6px 16px',
                fontSize: 10,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--text-dim)',
                fontFamily: 'var(--font-mono)',
              }}>
                Leads
              </div>
              {filteredLeads.map(lead => (
                <button
                  key={lead.id}
                  onClick={() => handleSelect(`lead:${lead.id}`)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 16px',
                    fontSize: 13,
                    color: 'var(--text)',
                    borderRadius: 0,
                    transition: 'background 0.1s',
                    textAlign: 'left',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div className="avatar" style={{ width: 22, height: 22, fontSize: 9 }}>
                    {lead.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 500 }}>{lead.name}</span>
                    <span style={{ color: 'var(--text-dim)', marginLeft: 6, fontSize: 11 }}>{lead.email}</span>
                  </div>
                  <span style={{
                    fontSize: 10,
                    padding: '1px 6px',
                    borderRadius: 'var(--r-full)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                  }}>
                    {lead.stage}
                  </span>
                </button>
              ))}
            </>
          )}

          {/* Command results */}
          {filteredCommands.length > 0 && (
            <>
              {/* Group by section */}
              {[...new Set(filteredCommands.map(c => c.section))].map(section => (
                <div key={section}>
                  <div style={{
                    padding: '6px 16px',
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: 'var(--text-dim)',
                    fontFamily: 'var(--font-mono)',
                    marginTop: filteredLeads.length > 0 || section !== filteredCommands[0]?.section ? 4 : 0,
                  }}>
                    {section}
                  </div>
                  {filteredCommands.filter(c => c.section === section).map(cmd => {
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.id}
                        onClick={() => handleSelect(cmd.action)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 16px',
                          fontSize: 13,
                          color: 'var(--text-2)',
                          borderRadius: 0,
                          transition: 'background 0.1s',
                          textAlign: 'left',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <Icon size={15} style={{ color: 'var(--text-dim)' }} />
                        <span style={{ flex: 1 }}>{cmd.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </>
          )}

          {filteredCommands.length === 0 && filteredLeads.length === 0 && (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-dim)', fontSize: 13 }}>
              No results found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
