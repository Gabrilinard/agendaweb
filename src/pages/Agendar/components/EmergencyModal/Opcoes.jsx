export const OptionCard = ({ selected, onClick, icon, title, description }) => (
  <div
    onClick={onClick}
    style={{
      flex: 1,
      border: selected ? '2px solid #E8611A' : '2px solid #E5E0DA',
      borderRadius: '10px',
      padding: '14px',
      cursor: 'pointer',
      background: selected ? '#FFF7F0' : '#FAFAF8',
      transition: 'all 0.15s',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
      <span style={{ fontSize: '18px' }}>{icon}</span>
      <span style={{ fontWeight: '700', fontSize: '13px', color: selected ? '#C2410C' : '#333', fontFamily: 'Figtree, sans-serif' }}>
        {title}
      </span>
    </div>
    <p style={{ fontSize: '12px', color: '#666', margin: 0, lineHeight: '1.45', fontFamily: 'Figtree, sans-serif' }}>
      {description}
    </p>
  </div>
);

export const Chip = ({ label, selected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      padding: '6px 13px',
      borderRadius: '99px',
      border: selected ? '1.5px solid #E8611A' : '1.5px solid #E0DFD9',
      background: selected ? '#FFF7F0' : 'white',
      color: selected ? '#C2410C' : '#555',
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
