import styled from 'styled-components';

const PageWrapper = styled.div`
  padding: 28px 32px;
  font-family: Figtree, sans-serif;
  @media (max-width: 768px) {
    padding: 20px 16px;
  }
`;

const TwoColGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 20px;
  align-items: flex-start;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const MapBox = styled.div`
  height: 480px;
  width: 100%;
  @media (max-width: 768px) {
    height: 300px;
  }
`;

const CARD = { background: 'white', borderRadius: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' };
const inputStyle = {
  width: '100%', padding: '10px 12px', border: '1px solid #E0DFD9',
  borderRadius: '8px', fontSize: '14px', fontFamily: 'Figtree, sans-serif',
  boxSizing: 'border-box', color: '#1a1a1a', background: '#F7F7F4',
};

const EditarMapa = ({
  LocationPickerEdit, handleMapClick,
  editLatitude, editLongitude,
  editUfRegiao, editCidade, setEditCidade, setEditUfRegiao,
  handleEditarMapa,
}) => {
  return (
    <PageWrapper>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#1a1a1a', margin: 0 }}>Editar Localização</h1>
        <p style={{ color: '#666', fontSize: '13px', margin: '4px 0 0' }}>Clique no mapa para definir sua localização de atendimento</p>
      </div>

      <TwoColGrid>
        {/* Map */}
        <div style={{ ...CARD, overflow: 'hidden' }}>
          <MapBox>
            <LocationPickerEdit
              onLocationSelect={handleMapClick}
              initialLat={editLatitude}
              initialLng={editLongitude}
            />
          </MapBox>
        </div>

        {/* Side form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={CARD}>
            <div style={{ padding: '18px 20px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 14px' }}>Localização selecionada</h3>

              {editLatitude && editLongitude ? (
                <div style={{ padding: '10px 14px', background: '#E8F5EF', borderRadius: '8px', marginBottom: '14px' }}>
                  <p style={{ margin: 0, fontSize: '12px', color: '#1B4D3E', fontWeight: '600' }}>Coordenadas</p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#1B4D3E' }}>
                    {editLatitude.toFixed(5)}, {editLongitude.toFixed(5)}
                  </p>
                </div>
              ) : (
                <div style={{ padding: '14px', background: '#F7F7F4', borderRadius: '8px', textAlign: 'center', color: '#666', fontSize: '13px', marginBottom: '14px' }}>
                  Nenhuma localização selecionada.<br />Clique no mapa ao lado.
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label htmlFor="uf-estado" style={{ fontSize: '12px', fontWeight: '600', color: '#555', display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>UF / Estado</label>
                  <input id="uf-estado"
                    type="text"
                    value={editUfRegiao}
                    onChange={e => setEditUfRegiao(e.target.value)}
                    placeholder="Preenchido automaticamente"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="cidade" style={{ fontSize: '12px', fontWeight: '600', color: '#555', display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cidade</label>
                  <input id="cidade"
                    type="text"
                    value={editCidade}
                    onChange={e => setEditCidade(e.target.value)}
                    placeholder="Preenchido automaticamente"
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleEditarMapa}
            style={{
              padding: '13px', background: '#1B4D3E', color: 'white',
              border: 'none', borderRadius: '10px', fontSize: '14px',
              fontWeight: '700', cursor: 'pointer', fontFamily: 'Figtree, sans-serif',
            }}
          >
            Salvar localização
          </button>
        </div>
      </TwoColGrid>
    </PageWrapper>
  );
};

export default EditarMapa;
