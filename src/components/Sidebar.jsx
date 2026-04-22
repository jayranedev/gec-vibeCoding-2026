import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Upload, Settings, LogOut, Sparkles } from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', icon: Users, showCount: true },
  { id: 'import', label: 'Import', icon: Upload },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, onOpenProfile }) {
  const { analytics } = useLeads();
  const { profile, initials, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-mark">
            <span></span>
            <span></span>
            <span></span>
          </div>
          LeadFlow
        </div>
      </div>

      <div className="sidebar-section">Navigation</div>
      <nav>
        {navItems.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <item.icon size={16} strokeWidth={1.8} />
            {item.label}
            {item.showCount && (
              <span className="nav-count">{analytics.total}</span>
            )}
          </div>
        ))}
      </nav>

      <div className="sidebar-section">Pipeline</div>
      {['New', 'Contacted', 'Qualified', 'Closed'].map(stage => (
        <div
          key={stage}
          className="nav-item"
          onClick={() => onNavigate('leads')}
          style={{ fontSize: '12px' }}
        >
          <span
            className={`stage-${stage.toLowerCase()}`}
            style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0 }}
          />
          {stage}
          <span className="nav-count">{analytics.byStage[stage]}</span>
        </div>
      ))}

      <div className="sidebar-footer">
        <div className="user-chip" onClick={onOpenProfile}>
          <div className="avatar">{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile?.full_name || 'Set up profile'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
              {profile?.role || 'Admin'}
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={(e) => { e.stopPropagation(); logout(); }}
            title="Sign out"
            style={{ opacity: 0.5, width: 24, height: 24 }}
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
