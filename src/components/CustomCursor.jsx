import { useState, useEffect, useRef } from 'react';

// 20 unique cursor shapes as React SVG elements
const CURSORS = [
  // 1. Arrow
  { name: 'Arrow', color: '#6366F1', render: (c) => <svg width="24" height="28" viewBox="0 0 24 28"><path d="M5 2l14 10-6.5 1.2 4 8-2.5 1.2-4-8L5 20z" fill={c} stroke="#fff" strokeWidth="1.5"/></svg> },
  // 2. Star
  { name: 'Star', color: '#F59E0B', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 2l2.9 6.5L22 9.5l-5 5.2L18.2 22 12 18.3 5.8 22 7 14.7 2 9.5l7.1-1z" fill={c} stroke="#fff" strokeWidth="1"/></svg> },
  // 3. Heart
  { name: 'Heart', color: '#EF4444', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill={c} stroke="#fff" strokeWidth="1"/></svg> },
  // 4. Lightning
  { name: 'Lightning', color: '#F59E0B', render: (c) => <svg width="20" height="26" viewBox="0 0 20 26"><path d="M11 1L1 15h8l-1 10L18 11h-8z" fill={c} stroke="#fff" strokeWidth="1"/></svg> },
  // 5. Rocket
  { name: 'Rocket', color: '#06B6D4', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 2c-4 4-6 8-6 12l3 2 3-2 3 2 3-2c0-4-2-8-6-12z" fill={c} stroke="#fff" strokeWidth="1"/><circle cx="12" cy="11" r="2" fill="#fff"/><path d="M5 18l-2 3h4z" fill={c} opacity="0.7"/><path d="M19 18l2 3h-4z" fill={c} opacity="0.7"/></svg> },
  // 6. Diamond
  { name: 'Diamond', color: '#8B5CF6', render: (c) => <svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 1L1 11l10 10 10-10z" fill={c} stroke="#fff" strokeWidth="1.2"/></svg> },
  // 7. Crosshair
  { name: 'Crosshair', color: '#6366F1', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke={c} strokeWidth="2"/><line x1="12" y1="1" x2="12" y2="7" stroke={c} strokeWidth="2"/><line x1="12" y1="17" x2="12" y2="23" stroke={c} strokeWidth="2"/><line x1="1" y1="12" x2="7" y2="12" stroke={c} strokeWidth="2"/><line x1="17" y1="12" x2="23" y2="12" stroke={c} strokeWidth="2"/><circle cx="12" cy="12" r="2.5" fill={c}/></svg> },
  // 8. Flame
  { name: 'Flame', color: '#EF4444', render: (c) => <svg width="20" height="26" viewBox="0 0 20 26"><path d="M10 1C8 5 4 7 4 13a6 6 0 0012 0C16 7 12 5 10 1z" fill={c} stroke="#fff" strokeWidth="1"/><path d="M10 23a3 3 0 003-3c0-3-3-4.5-3-7 0 2.5-3 4-3 7a3 3 0 003 3z" fill="#F59E0B"/></svg> },
  // 9. Music
  { name: 'Music', color: '#8B5CF6', render: (c) => <svg width="22" height="24" viewBox="0 0 22 24"><rect x="11" y="2" width="2.5" height="15" rx="1" fill={c}/><circle cx="8" cy="19" r="4" fill={c}/><path d="M13 2l7 3v4l-7-3z" fill={c}/></svg> },
  // 10. Peace
  { name: 'Peace', color: '#22C55E', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke={c} strokeWidth="2.5"/><line x1="12" y1="2" x2="12" y2="22" stroke={c} strokeWidth="2.5"/><line x1="12" y1="12" x2="5" y2="19" stroke={c} strokeWidth="2.5"/><line x1="12" y1="12" x2="19" y2="19" stroke={c} strokeWidth="2.5"/></svg> },
  // 11. Eye
  { name: 'Eye', color: '#06B6D4', render: (c) => <svg width="26" height="18" viewBox="0 0 26 18"><path d="M1 9s5-8 12-8 12 8 12 8-5 8-12 8S1 9 1 9z" fill="none" stroke={c} strokeWidth="2"/><circle cx="13" cy="9" r="4" fill={c}/><circle cx="13" cy="9" r="1.5" fill="#fff"/></svg> },
  // 12. Crown
  { name: 'Crown', color: '#F59E0B', render: (c) => <svg width="26" height="22" viewBox="0 0 26 22"><path d="M3 18h20v3H3z" fill={c}/><path d="M4 18L1 6l6 4 6-9 6 9 6-4-3 12z" fill={c} stroke="#fff" strokeWidth="0.8"/></svg> },
  // 13. Leaf
  { name: 'Leaf', color: '#22C55E', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><path d="M6 21c0 0 2-10 11-14 0 0-5 0-8 2s-4 7-4 7" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round"/><path d="M21 3s-6 0-11 5 -5 11-5 11" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="14" cy="10" rx="5" ry="3" transform="rotate(-45 14 10)" fill={c} opacity="0.3"/></svg> },
  // 14. Palette
  { name: 'Palette', color: '#8B5CF6', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 2A10 10 0 002 12a10 10 0 0010 10c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4c3 0 5.6-2.5 5.6-5.6C23 5.4 18 2 12 2z" fill={c} opacity="0.15" stroke={c} strokeWidth="1.5"/><circle cx="8" cy="10" r="2" fill="#EF4444"/><circle cx="12" cy="6" r="2" fill="#F59E0B"/><circle cx="16" cy="10" r="2" fill="#22C55E"/><circle cx="10" cy="15" r="2" fill="#06B6D4"/></svg> },
  // 15. Compass
  { name: 'Compass', color: '#6366F1', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke={c} strokeWidth="2"/><polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88" fill={c}/><polygon points="9.88,9.88 7.76,16.24 14.12,14.12" fill="#fff" opacity="0.5"/></svg> },
  // 16. Target
  { name: 'Target', color: '#EF4444', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke={c} strokeWidth="2"/><circle cx="12" cy="12" r="6" fill="none" stroke={c} strokeWidth="2"/><circle cx="12" cy="12" r="2.5" fill={c}/></svg> },
  // 17. Atom
  { name: 'Atom', color: '#06B6D4', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="10" ry="4.5" fill="none" stroke={c} strokeWidth="1.5" transform="rotate(0 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" fill="none" stroke={c} strokeWidth="1.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" fill="none" stroke={c} strokeWidth="1.5" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="3" fill={c}/></svg> },
  // 18. Moon
  { name: 'Moon', color: '#F59E0B', render: (c) => <svg width="22" height="22" viewBox="0 0 22 22"><path d="M19 11.79A8 8 0 1110.21 3 6 6 0 0019 11.79z" fill={c} stroke="#fff" strokeWidth="1"/></svg> },
  // 19. Paw
  { name: 'Paw', color: '#8B5CF6', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><ellipse cx="8" cy="6.5" rx="2.2" ry="3" fill={c}/><ellipse cx="16" cy="6.5" rx="2.2" ry="3" fill={c}/><ellipse cx="4.5" cy="12" rx="2" ry="2.5" fill={c}/><ellipse cx="19.5" cy="12" rx="2" ry="2.5" fill={c}/><path d="M12 22c-3.5 0-5.5-2-6.5-4.5S5 13 7.5 13h9c2.5 0 3.5 2 2.5 4.5S15.5 22 12 22z" fill={c}/></svg> },
  // 20. Sparkle
  { name: 'Sparkle', color: '#6366F1', render: (c) => <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 1l2 7h7l-5.5 4.5 2 7L12 15l-5.5 4.5 2-7L3 8h7z" fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round"/><path d="M12 6l1 3.5h3.5l-2.8 2.2 1 3.5L12 13l-2.7 2.2 1-3.5L7.5 9.5H11z" fill={c}/></svg> },
];

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [cursorIdx, setCursorIdx] = useState(0);
  const [clicking, setClicking] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const [visible, setVisible] = useState(false);
  const labelTimeout = useRef(null);

  useEffect(() => {
    const handleMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
    };

    const handleDown = () => {
      setClicking(true);
      setCursorIdx(prev => (prev + 1) % CURSORS.length);
      setShowLabel(true);
      clearTimeout(labelTimeout.current);
      labelTimeout.current = setTimeout(() => setShowLabel(false), 900);
    };

    const handleUp = () => setClicking(false);
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      clearTimeout(labelTimeout.current);
    };
  }, [visible]);

  const cursor = CURSORS[cursorIdx];

  return (
    <>
      {/* Trailing ring */}
      <div
        className="cursor-ring"
        style={{
          left: pos.x,
          top: pos.y,
          opacity: visible ? 0.4 : 0,
          transform: `translate(-50%, -50%) scale(${clicking ? 2 : 1})`,
          borderColor: cursor.color,
        }}
      />

      {/* Cursor SVG shape */}
      <div
        className="cursor-icon"
        style={{
          left: pos.x,
          top: pos.y,
          opacity: visible ? 1 : 0,
          transform: `translate(-3px, -2px) scale(${clicking ? 0.75 : 1}) rotate(${clicking ? '15deg' : '0deg'})`,
        }}
      >
        {cursor.render(cursor.color)}
      </div>

      {/* Cursor name label */}
      {showLabel && (
        <div
          className="cursor-label"
          style={{
            left: pos.x + 22,
            top: pos.y + 22,
            background: cursor.color,
          }}
        >
          {cursor.name}
        </div>
      )}
    </>
  );
}
