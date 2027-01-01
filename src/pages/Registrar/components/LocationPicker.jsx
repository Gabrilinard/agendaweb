import { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { buscarEndereco, buscarEnderecoPorCoordenadas } from '../../../utils/geocoding';

const useDebouncedValue = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

const FlyToPosition = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, Math.max(map.getZoom(), 14));
  }, [position]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

const LocationPicker = ({ onLocationSelect, initialLat, initialLng }) => {
  const [position, setPosition] = useState(
    initialLat && initialLng ? [initialLat, initialLng] : null
  );
  const [endereco, setEndereco] = useState('');
  const [sugestoes, setSugestoes] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
  const ignorarProximaBusca = useRef(false);
  const buscaDebounced = useDebouncedValue(endereco, 400);

  useEffect(() => {
    if (initialLat && initialLng) setPosition([initialLat, initialLng]);
  }, [initialLat, initialLng]);

  useEffect(() => {
    if (ignorarProximaBusca.current) { ignorarProximaBusca.current = false; return; }
    const termo = buscaDebounced.trim();
    if (termo.length < 3) { setSugestoes([]); return; }
    let cancelado = false;
    setBuscando(true);
    buscarEndereco(termo)
      .then(data => { if (!cancelado) setSugestoes(data); })
      .catch(() => { if (!cancelado) setSugestoes([]); })
      .finally(() => { if (!cancelado) setBuscando(false); });
    return () => { cancelado = true; };
  }, [buscaDebounced]);

  const reverseGeocode = async (lat, lng) => {
    const displayName = await buscarEnderecoPorCoordenadas(lat, lng);
    if (displayName) {
      ignorarProximaBusca.current = true;
      setEndereco(displayName);
    }
  };

  const selecionarSugestao = (s) => {
    const lat = parseFloat(s.lat);
    const lng = parseFloat(s.lon);
    ignorarProximaBusca.current = true;
    setEndereco(s.display_name);
    setSugestoes([]);
    setMostrarSugestoes(false);
    setPosition([lat, lng]);
    onLocationSelect(lat, lng);
  };

  function LocationMarker() {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        onLocationSelect(lat, lng);
        reverseGeocode(lat, lng);
      },
    });
    return position ? <Marker position={position} /> : null;
  }

  return (
    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ position: 'relative' }}>
        <input aria-label="Digite o endereço (rua, cidade, estado...)"
          type="text"
          value={endereco}
          onChange={e => { setEndereco(e.target.value); setMostrarSugestoes(true); }}
          onFocus={() => setMostrarSugestoes(true)}
          onBlur={() => setTimeout(() => setMostrarSugestoes(false), 150)}
          placeholder="Digite o endereço (rua, cidade, estado...)"
          style={{
            width: '100%', padding: '10px 12px', border: '1px solid #ccc',
            borderRadius: '4px', fontSize: '14px', fontFamily: 'Figtree, sans-serif',
            boxSizing: 'border-box',
          }}
        />
        {mostrarSugestoes && (buscando || sugestoes.length > 0) && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1000,
            background: 'white', border: '1px solid #ccc', borderRadius: '4px',
            marginTop: '4px', maxHeight: '220px', overflowY: 'auto',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}>
            {buscando && <div style={{ padding: '10px 12px', fontSize: '13px', color: '#666' }}>Buscando...</div>}
            {!buscando && sugestoes.map((s, i) => (
              <div
                key={`${s.place_id}-${i}`}
                onMouseDown={() => selecionarSugestao(s)}
                style={{ padding: '10px 12px', fontSize: '13px', cursor: 'pointer', borderBottom: i < sugestoes.length - 1 ? '1px solid #eee' : 'none' }}
              >
                {s.display_name}
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ flex: 1, minHeight: 0, borderRadius: '4px', overflow: 'hidden' }}>
        <MapContainer center={position || [-14.235, -51.9253]} zoom={position ? 14 : 4} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker />
          <FlyToPosition position={position} />
        </MapContainer>
      </div>
    </div>
  );
};

export default LocationPicker;
