import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import styled from 'styled-components';

const PagePad = styled.div`
  padding: 28px 32px;
  font-family: Figtree, sans-serif;
  @media (max-width: 768px) { padding: 20px 16px; }
`;

const CenteredWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  @media (max-width: 768px) { align-items: stretch; }
`;

const CARD = { background: 'white', borderRadius: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' };
const inputS = {
  padding: '10px 12px', border: '1.5px solid #E0DFD9', borderRadius: '8px',
  fontSize: '14px', fontFamily: 'Figtree, sans-serif', outline: 'none', color: '#1a1a1a',
  background: 'white', width: '100%', boxSizing: 'border-box',
};
const labelS = { fontSize: '13px', fontWeight: '500', color: '#555', display: 'block', marginBottom: '6px' };

const CriarConsulta = ({
  cpfUsuario, setCpfUsuario, userId,
  nomeReserva, sobrenomeReserva, emailReserva, telefoneReserva,
  dataReserva, setDataReserva,
  horarioReserva, setHorarioReserva,
  formatarHorarioBrasil,
  handleCreateReserva,
}) => {
  const formatCPF = (val) => {
    const d = val.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  };

  const handleHorarioChange = (e) => {
    let v = e.target.value.replace(/\D/g, '');
    if (v.length <= 2) setHorarioReserva(v);
    else if (v.length <= 4) setHorarioReserva(v.slice(0, 2) + ':' + v.slice(2));
    else setHorarioReserva(v.slice(0, 2) + ':' + v.slice(2, 4));
  };

  return (
    <PagePad>
    <CenteredWrap>
      <div style={{ width: '100%', maxWidth: '520px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a1a', margin: 0 }}>Criar consulta para paciente</h1>
          <p style={{ color: '#666', fontSize: '14px', margin: '6px 0 0' }}>Agende uma consulta diretamente para um paciente pelo CPF.</p>
        </div>

        <div style={CARD}>
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label htmlFor="cpf-do-paciente" style={labelS}>CPF do paciente</label>
              <input id="cpf-do-paciente"
                type="text" value={cpfUsuario}
                onChange={e => setCpfUsuario(formatCPF(e.target.value))}
                placeholder="000.000.000-00" maxLength={14}
                style={{ ...inputS, fontSize: '16px', padding: '12px 14px' }}
                autoFocus
              />
            </div>

            {userId ? (
              <div style={{ padding: '14px 16px', background: '#E8F5EF', borderRadius: '10px', border: '1.5px solid #9DD8CC', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#1B4D3E', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px', flexShrink: 0 }}>
                  {(nomeReserva?.[0] || '?').toUpperCase()}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: '700', fontSize: '15px', color: '#1B4D3E' }}>{nomeReserva} {sobrenomeReserva}</p>
                  <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#1B4D3E' }}>{emailReserva}{telefoneReserva ? ` · ${telefoneReserva}` : ''}</p>
                </div>
              </div>
            ) : cpfUsuario.replace(/\D/g, '').length === 11 ? (
              <div style={{ padding: '12px 16px', background: '#FEF2F2', borderRadius: '8px', border: '1.5px solid #FECACA' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#991B1B', fontWeight: '500' }}>Paciente não encontrado com este CPF.</p>
              </div>
            ) : null}

            <div>
              <label style={labelS}>Data da consulta</label>
              <div style={{ border: '1.5px solid #E0DFD9', borderRadius: '8px', overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
                <DatePicker selected={dataReserva} onChange={d => d && setDataReserva(d)} minDate={new Date()} dateFormat="dd/MM/yyyy" locale="pt-BR" showPopperArrow={false} inline />
              </div>
            </div>

            <div>
              <label htmlFor="horario" style={labelS}>Horário</label>
              <input id="horario"
                type="text" placeholder="HH:MM"
                value={horarioReserva ? (formatarHorarioBrasil(horarioReserva) || horarioReserva) : ''}
                onChange={handleHorarioChange} maxLength={5}
                style={{ ...inputS, fontSize: '16px', padding: '12px 14px', letterSpacing: '2px' }}
              />
            </div>
          </div>

          <div style={{ padding: '16px 24px', borderTop: '1px solid #F0EFE9', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button style={{ padding: '10px 20px', background: 'none', border: '1.5px solid #E0DFD9', borderRadius: '8px', fontSize: '14px', color: '#555', cursor: 'pointer', fontFamily: 'Figtree, sans-serif' }}>
              Limpar
            </button>
            <button
              onClick={handleCreateReserva}
              disabled={!userId}
              style={{ padding: '10px 28px', background: userId ? '#1B4D3E' : '#767676', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: userId ? 'pointer' : 'not-allowed', fontFamily: 'Figtree, sans-serif' }}
            >
              ✓ Criar consulta
            </button>
          </div>
        </div>
      </div>
    </CenteredWrap>
    </PagePad>
  );
};

export default CriarConsulta;
