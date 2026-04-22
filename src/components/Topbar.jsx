import { Search, Sun, Moon, Bell } from 'lucide-react';

const pageTitles = {
  dashboard: 'Dashboard',
  leads: 'Leads',
  settings: 'Settings',
};

export default function Topbar({ page, theme, toggleTheme, onOpenCommand, onToggleNotifications, unreadCount }) {
  return (
    <div className="topbar">
      <div className="breadcrumb">
        <span style={{ color: 'var(--text-dim)' }}>LeadFlow</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M4.5 2.5L7.5 6L4.5 9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="crumb-current">{pageTitles[page] || 'Dashboard'}</span>
      </div>

      <div
        className="search-input"
        onClick={onOpenCommand}
        style={{ cursor: 'pointer' }}
      >
        <Search size={14} />
        <span style={{ flex: 1, color: 'var(--text-muted)' }}>Search or run command...</span>
        <span className="mono" style={{
          fontSize: 11,
          color: 'var(--text-dim)',
          border: '1px solid var(--border)',
          padding: '1px 5px',
          borderRadius: 4,
        }}>⌘K</span>
      </div>

      <div className="topbar-actions">
        <button
          className="icon-btn"
          title="Notifications"
          onClick={onToggleNotifications}
          style={{ position: 'relative' }}
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="notif-badge-count">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </div>
    </div>
  );
}
