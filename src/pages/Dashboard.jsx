import { useLeads } from '../context/LeadContext';
import { Users, Target, TrendingUp, BarChart3, ArrowUpRight } from 'lucide-react';
import { getSourceColor } from '../components/SourceBadge';

const stageColors = {
  'New': '#3b82f6',
  'Contacted': '#f59e0b',
  'Qualified': '#8b5cf6',
  'Closed': '#22c55e',
};

export default function Dashboard({ onNavigate }) {
  const { analytics, leads, activities } = useLeads();

  const recentActivities = activities.slice(0, 8);

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  // Source chart data
  const sourceEntries = Object.entries(analytics.bySource).sort((a, b) => b[1] - a[1]);
  const maxSourceCount = Math.max(...sourceEntries.map(([, v]) => v), 1);

  return (
    <div className="content">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Overview of your lead pipeline and performance</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('leads')}>
          <Users size={14} />
          View All Leads
        </button>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card animate-fade-up" style={{ animationDelay: '0s' }}>
          <div className="stat-label">
            Total Leads
            <Users size={16} style={{ color: 'var(--text-dim)' }} />
          </div>
          <div className="stat-value">{analytics.total}</div>
          <div className="stat-trend up">
            <ArrowUpRight size={14} />
            Active pipeline
          </div>
        </div>

        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.05s' }}>
          <div className="stat-label">
            Conversion Count
            <Target size={16} style={{ color: 'var(--text-dim)' }} />
          </div>
          <div className="stat-value">{analytics.conversionCount}</div>
          <div className="stat-trend up">
            <ArrowUpRight size={14} />
            Closed deals
          </div>
        </div>

        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-label">
            Conversion Rate
            <TrendingUp size={16} style={{ color: 'var(--text-dim)' }} />
          </div>
          <div className="stat-value">{analytics.conversionRate}%</div>
          <div className="stat-trend up">
            <ArrowUpRight size={14} />
            Overall rate
          </div>
        </div>

        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="stat-label">
            Sources
            <BarChart3 size={16} style={{ color: 'var(--text-dim)' }} />
          </div>
          <div className="stat-value">{Object.keys(analytics.bySource).length}</div>
          <div className="stat-trend up">
            <ArrowUpRight size={14} />
            Active channels
          </div>
        </div>
      </div>

      {/* Dashboard grid */}
      <div className="dashboard-grid">
        {/* Left: Pipeline funnel + Source breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Pipeline funnel */}
          <div className="panel animate-fade-up" style={{ animationDelay: '0.2s' }}>
            <div className="panel-header">
              <span className="panel-title">Pipeline Funnel</span>
              <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                {analytics.total} total leads
              </span>
            </div>
            <div className="panel-body">
              {['New', 'Contacted', 'Qualified', 'Closed'].map(stage => {
                const count = analytics.byStage[stage];
                const pct = analytics.total > 0 ? (count / analytics.total) * 100 : 0;
                return (
                  <div className="funnel-row" key={stage}>
                    <span className="funnel-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: stageColors[stage],
                        flexShrink: 0,
                      }} />
                      {stage}
                    </span>
                    <div className="funnel-bar">
                      <div
                        className="funnel-bar-fill"
                        style={{
                          width: `${Math.max(pct, 2)}%`,
                          background: stageColors[stage],
                        }}
                      />
                    </div>
                    <span className="funnel-value">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Source breakdown */}
          <div className="panel animate-fade-up" style={{ animationDelay: '0.25s' }}>
            <div className="panel-header">
              <span className="panel-title">Leads by Source Channel</span>
            </div>
            <div className="panel-body">
              {sourceEntries.map(([source, count]) => {
                const pct = (count / maxSourceCount) * 100;
                return (
                  <div className="funnel-row" key={source}>
                    <span className="funnel-label">{source}</span>
                    <div className="funnel-bar">
                      <div
                        className="funnel-bar-fill"
                        style={{
                          width: `${Math.max(pct, 4)}%`,
                          background: getSourceColor(source),
                        }}
                      />
                    </div>
                    <span className="funnel-value">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Recent activity */}
        <div className="panel animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <div className="panel-header">
            <span className="panel-title">Recent Activity</span>
          </div>
          <div className="panel-body">
            {recentActivities.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-dim)', textAlign: 'center', padding: '20px 0' }}>
                No activity yet. Start by adding or updating leads.
              </p>
            ) : (
              recentActivities.map(act => (
                <div key={act.id} className="activity-item">
                  <span className="activity-dot" style={{
                    background: act.type === 'status_change' ? 'var(--accent)' :
                                act.type === 'created' ? 'var(--success)' : 'var(--text-dim)',
                  }} />
                  <div style={{ flex: 1, color: 'var(--text-2)', fontSize: 13 }}>
                    {act.content}
                  </div>
                  <span className="activity-time">{formatTime(act.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
