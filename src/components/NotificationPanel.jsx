import { useState, useEffect, useRef } from 'react';
import { X, Bell, Mail, Reply, UserPlus, ArrowRightLeft, Sparkles, Trash2 } from 'lucide-react';

export default function NotificationPanel({ notifications, onClose, onClear, onMarkRead }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  const getIcon = (type) => {
    switch (type) {
      case 'reply': return <Reply size={13} />;
      case 'email_sent': return <Mail size={13} />;
      case 'lead_added': return <UserPlus size={13} />;
      case 'stage_change': return <ArrowRightLeft size={13} />;
      case 'ai_generated': return <Sparkles size={13} />;
      default: return <Bell size={13} />;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'reply': return '#22c55e';
      case 'email_sent': return '#8b5cf6';
      case 'lead_added': return '#3b82f6';
      case 'stage_change': return '#f59e0b';
      case 'ai_generated': return 'var(--accent)';
      default: return 'var(--text-dim)';
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="notif-panel animate-fade-up" ref={panelRef}>
      <div className="notif-header">
        <span style={{ fontSize: 14, fontWeight: 600 }}>Notifications</span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {notifications.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={onClear} style={{ fontSize: 11 }}>
              <Trash2 size={11} />
              Clear all
            </button>
          )}
          <button className="icon-btn" onClick={onClose} style={{ width: 24, height: 24 }}>
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="notif-body">
        {notifications.length === 0 ? (
          <div className="notif-empty">
            <Bell size={24} style={{ color: 'var(--text-dim)', marginBottom: 8 }} />
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
              No notifications yet
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-dim)', margin: '4px 0 0' }}>
              You'll see email replies and updates here
            </p>
          </div>
        ) : (
          notifications.map((notif, i) => (
            <div
              key={notif.id || i}
              className={`notif-item ${notif.read ? '' : 'unread'}`}
              onClick={() => onMarkRead(notif.id)}
            >
              <div className="notif-icon" style={{ color: getIconColor(notif.type) }}>
                {getIcon(notif.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="notif-text">{notif.message}</div>
                {notif.detail && (
                  <div className="notif-detail">{notif.detail}</div>
                )}
                <div className="notif-time">{formatTime(notif.created_at)}</div>
              </div>
              {!notif.read && <div className="notif-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
