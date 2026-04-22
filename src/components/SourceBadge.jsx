const sourceConfig = {
  'Google Ads': { abbr: 'GA', className: 'src-google' },
  'Instagram':  { abbr: 'IG', className: 'src-instagram' },
  'Website':    { abbr: 'WB', className: 'src-website' },
  'Referral':   { abbr: 'RF', className: 'src-referral' },
  'LinkedIn':   { abbr: 'LI', className: 'src-linkedin' },
  'Facebook':   { abbr: 'FB', className: 'src-facebook' },
  'Email Campaign': { abbr: 'EC', className: 'src-email' },
};

export default function SourceBadge({ source }) {
  const config = sourceConfig[source] || { abbr: '??', className: '' };

  return (
    <span className={`src-badge ${config.className}`}>
      <span className="src-icon">{config.abbr}</span>
      {source}
    </span>
  );
}

export function getSourceColor(source) {
  const map = {
    'Google Ads': '#f59e0b',
    'Instagram': '#ef4444',
    'Website': '#3b82f6',
    'Referral': '#22c55e',
    'LinkedIn': '#0077b5',
    'Facebook': '#1877f2',
    'Email Campaign': '#8b5cf6',
  };
  return map[source] || '#6b7280';
}
