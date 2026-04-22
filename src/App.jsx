import { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LeadProvider, useLeads } from './context/LeadContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import LeadsPage from './pages/LeadsPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import ImportModal from './components/ImportModal';
import CustomCursor from './components/CustomCursor';
import CommandPalette from './components/CommandPalette';
import AddLeadModal from './components/AddLeadModal';
import LeadDetail from './components/LeadDetail';
import AIModal from './components/AIModal';
import ProfileModal from './components/ProfileModal';
import NotificationPanel from './components/NotificationPanel';
import Toast from './components/Toast';

const NOTIF_STORAGE_KEY = 'leadflow_notifications';

function loadNotifications() {
  try {
    const stored = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return [];
}

function saveNotifications(notifs) {
  localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifs));
}

function AppContent() {
  const [page, setPage] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('leadflow_theme') || 'light');
  const [showImport, setShowImport] = useState(false);
  const [showCommand, setShowCommand] = useState(false);
  const [showAddLead, setShowAddLead] = useState(false);
  const [detailLead, setDetailLead] = useState(null);
  const [editLead, setEditLead] = useState(null);
  const [aiLead, setAiLead] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(loadNotifications);
  const { toast, leads } = useLeads();

  // Persist notifications
  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  // Helper: add notification
  const addNotification = useCallback((type, message, detail = null) => {
    const notif = {
      id: crypto.randomUUID(),
      type,
      message,
      detail,
      read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications(prev => [notif, ...prev].slice(0, 50)); // Keep max 50
  }, []);

  // Expose addNotification globally for other components
  useEffect(() => {
    window.__leadflow_notify = addNotification;
    return () => { delete window.__leadflow_notify; };
  }, [addNotification]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleClearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const handleMarkRead = useCallback((id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  // Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('leadflow_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(t => t === 'light' ? 'dark' : 'light'), []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      // ⌘K or Ctrl+K → Command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommand(prev => !prev);
      }
      // A → Add lead (only when no modal/input is focused)
      if (e.key === 'a' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = document.activeElement?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
          if (!showAddLead && !showImport && !showCommand && !aiLead && !editLead && !showProfile) {
            setShowAddLead(true);
          }
        }
      }
      // Escape → close notifications
      if (e.key === 'Escape' && showNotifications) {
        setShowNotifications(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showAddLead, showImport, showCommand, aiLead, editLead, showProfile, showNotifications]);

  // Navigation handler
  const handleNavigate = useCallback((target) => {
    if (target === 'import') {
      setShowImport(true);
    } else {
      setPage(target);
    }
  }, []);

  // Command palette actions
  const handleCommandAction = useCallback((action) => {
    if (action === 'addLead') setShowAddLead(true);
    else if (action === 'import') setShowImport(true);
    else if (action === 'toggleTheme') toggleTheme();
    else if (action === 'profile') setShowProfile(true);
    else if (action.startsWith('nav:')) setPage(action.split(':')[1]);
    else if (action.startsWith('lead:')) {
      const lead = leads.find(l => l.id === action.split(':')[1]);
      if (lead) {
        setDetailLead(lead);
        setPage('leads');
      }
    }
  }, [leads, toggleTheme]);

  // Handlers for lead detail → edit/AI
  const handleEditFromDetail = useCallback((lead) => {
    setDetailLead(null);
    setEditLead(lead);
  }, []);

  const handleAIFromDetail = useCallback((lead) => {
    setDetailLead(null);
    setAiLead(lead);
  }, []);

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={handleNavigate} />;
      case 'leads': return (
        <LeadsPage
          onOpenImport={() => setShowImport(true)}
          onOpenDetail={setDetailLead}
          onOpenAI={setAiLead}
          onOpenEdit={setEditLead}
          onAddLead={() => setShowAddLead(true)}
        />
      );
      case 'settings': return (
        <SettingsPage
          theme={theme}
          toggleTheme={toggleTheme}
          onOpenProfile={() => setShowProfile(true)}
        />
      );
      default: return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={page}
        onNavigate={handleNavigate}
        onOpenProfile={() => setShowProfile(true)}
      />
      <div className="main">
        <Topbar
          page={page}
          theme={theme}
          toggleTheme={toggleTheme}
          onOpenCommand={() => setShowCommand(true)}
          onToggleNotifications={() => setShowNotifications(prev => !prev)}
          unreadCount={unreadCount}
        />
        {renderPage()}
      </div>

      {/* Overlays */}
      {showImport && <ImportModal onClose={() => setShowImport(false)} />}
      {showCommand && (
        <CommandPalette
          onClose={() => setShowCommand(false)}
          onAction={handleCommandAction}
        />
      )}
      {showAddLead && (
        <AddLeadModal onClose={() => setShowAddLead(false)} />
      )}
      {editLead && (
        <AddLeadModal
          editLead={editLead}
          onClose={() => setEditLead(null)}
        />
      )}
      {aiLead && (
        <AIModal
          lead={aiLead}
          onClose={() => setAiLead(null)}
        />
      )}
      {detailLead && (
        <LeadDetail
          lead={detailLead}
          onClose={() => setDetailLead(null)}
          onEdit={handleEditFromDetail}
          onAI={handleAIFromDetail}
        />
      )}
      {showProfile && (
        <ProfileModal onClose={() => setShowProfile(false)} />
      )}
      {showNotifications && (
        <NotificationPanel
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onClear={handleClearNotifications}
          onMarkRead={handleMarkRead}
        />
      )}
      {toast && <Toast message={toast.message} type={toast.type} />}
      <CustomCursor />
    </div>
  );
}

function AuthGate() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
        flexDirection: 'column',
        gap: 16,
      }}>
        <div className="logo" style={{ fontSize: 22 }}>
          <div className="logo-mark" style={{ height: 24 }}>
            <span style={{ height: 12 }}></span>
            <span style={{ height: 24 }}></span>
            <span style={{ height: 18 }}></span>
          </div>
          LeadFlow
        </div>
        <div className="login-spinner" style={{ width: 24, height: 24 }} />
        <CustomCursor />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <CustomCursor />
      </>
    );
  }

  return (
    <LeadProvider>
      <AppContent />
    </LeadProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
