import { Sun, Moon, RotateCcw, Database, Cloud, HardDrive, User, Mail, Shield } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage({ theme, toggleTheme, onOpenProfile }) {
  const { resetToDemo, analytics, isSupabase } = useLeads();
  const { profile, isSupabase: authSupabase } = useAuth();

  return (
    <div className="content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your LeadFlow preferences</p>
        </div>
      </div>

      <div style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Profile */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0s' }}>
          <div className="panel-header">
            <span className="panel-title">Profile</span>
          </div>
          <div className="panel-body">
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                  {profile?.full_name
                    ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                    : 'U'
                  }
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {profile?.full_name || 'Not set'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {profile?.email || 'No email'} · {profile?.role || 'Admin'}
                  </div>
                  {profile?.company && (
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                      {profile.company}
                    </div>
                  )}
                </div>
              </div>
              <button className="btn btn-secondary" onClick={onOpenProfile}>
                <User size={14} />
                Edit Profile
              </button>
            </div>
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-dim)' }}>
              <Shield size={10} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Your profile info is used as sender identity in AI-generated follow-up emails
            </div>
          </div>
        </div>

        {/* Theme */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0.05s' }}>
          <div className="panel-header">
            <span className="panel-title">Appearance</span>
          </div>
          <div className="panel-body">
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>Theme</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Switch between light and dark mode
                </div>
              </div>
              <button className="btn btn-secondary" onClick={toggleTheme}>
                {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="panel-header">
            <span className="panel-title">Data Management</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>Current Data</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {analytics.total} leads stored {isSupabase ? 'in Supabase' : 'locally'}
                </div>
              </div>
              <span className="badge" style={{
                background: isSupabase ? 'rgba(34,197,94,0.1)' : 'var(--surface-2)',
                color: isSupabase ? 'var(--success)' : 'var(--text-muted)',
                borderColor: isSupabase ? 'rgba(34,197,94,0.3)' : 'var(--border)',
              }}>
                {isSupabase ? <Cloud size={12} /> : <HardDrive size={12} />}
                {isSupabase ? 'Supabase' : 'localStorage'}
              </span>
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>Reset Demo Data</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Restore the original 30 demo leads
                </div>
              </div>
              <button className="btn btn-secondary" onClick={() => {
                if (confirm('Reset all data to demo leads? This cannot be undone.')) {
                  resetToDemo();
                }
              }}>
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* AI Config */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="panel-header">
            <span className="panel-title">AI Configuration</span>
          </div>
          <div className="panel-body">
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>API Key Status</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                Set <code className="mono" style={{ background: 'var(--surface-2)', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>VITE_OPENAI_API_KEY</code> in your <code className="mono" style={{ background: 'var(--surface-2)', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>.env</code> file
              </div>
              <span className={`badge`} style={{
                background: import.meta.env.VITE_OPENAI_API_KEY ? 'rgba(34,197,94,0.1)' : 'var(--surface-2)',
                color: import.meta.env.VITE_OPENAI_API_KEY ? 'var(--success)' : 'var(--text-muted)',
                borderColor: import.meta.env.VITE_OPENAI_API_KEY ? 'rgba(34,197,94,0.3)' : 'var(--border)',
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: import.meta.env.VITE_OPENAI_API_KEY ? 'var(--success)' : 'var(--text-dim)',
                }} />
                {import.meta.env.VITE_OPENAI_API_KEY ? 'Connected to GPT-4o mini' : 'Using smart templates (no API key)'}
              </span>
            </div>
          </div>
        </div>

        {/* Auth Status */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="panel-header">
            <span className="panel-title">Authentication</span>
          </div>
          <div className="panel-body">
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>Auth Mode</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {authSupabase ? 'Supabase Auth (email + password)' : 'Local mode (no server auth)'}
                </div>
              </div>
              <span className="badge" style={{
                background: authSupabase ? 'rgba(34,197,94,0.1)' : 'var(--surface-2)',
                color: authSupabase ? 'var(--success)' : 'var(--text-muted)',
                borderColor: authSupabase ? 'rgba(34,197,94,0.3)' : 'var(--border)',
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: authSupabase ? 'var(--success)' : 'var(--text-dim)',
                }} />
                {authSupabase ? 'Supabase' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0.25s' }}>
          <div className="panel-header">
            <span className="panel-title">About</span>
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div className="logo" style={{ fontSize: 15 }}>
                <div className="logo-mark" style={{ height: 16 }}>
                  <span style={{ height: 8 }}></span>
                  <span style={{ height: 16 }}></span>
                  <span style={{ height: 12 }}></span>
                </div>
                LeadFlow
              </div>
              <span className="badge" style={{ fontSize: 10 }}>v2.0</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              AI-powered lead management dashboard for marketing agencies. 
              Built with React, Tailwind CSS, dnd-kit, and Supabase.
              Features: Auth, Email Tracking, AI Follow-ups with context.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
