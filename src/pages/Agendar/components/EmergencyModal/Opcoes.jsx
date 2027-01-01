export const OptionCard = ({ selected, onClick, icon, title, description }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    style={{
      flex: 1,
      border: selected ? '2px solid #C2410C' : '2px solid #E5E0DA',
      borderRadius: '10px',
      padding: '14px',
      cursor: 'pointer',
      textAlign: 'left',
      background: selected ? '#FFF7F0' : '#FAFAF8',
      transition: 'all 0.15s',
    }}
  >
    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
      <span aria-hidden style={{ fontSize: '18px' }}>{icon}</span>
      <span style={{ fontWeight: '700', fontSize: '13px', color: selected ? '#B93C0A' : '#333', fontFamily: 'Figtree, sans-serif' }}>
        {title}
      </span>
    </span>
    <span style={{ display: 'block', fontSize: '12px', color: '#555', lineHeight: '1.45', fontFamily: 'Figtree, sans-serif' }}>
      {description}
    </span>
  </button>
);

export const Chip = ({ label, selected, onClick }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    style={{
      padding: '6px 13px',
      borderRadius: '99px',
      border: selected ? '1.5px solid #C2410C' : '1.5px solid #E0DFD9',
      background: selected ? '#FFF7F0' : 'white',
      color: selected ? '#B93C0A' : '#555',
      fontSize: '12px',
      fontWeight: selected ? '600' : '400',
      cursor: 'pointer',
      fontFamily: 'Figtree, sans-serif',
      transition: 'all 0.12s',
    }}
  >
    {label}
  </button>
);
