import Ditar from '../../../../components/Acessibilidade/Ditar';
import OuvirPagina from '../../../../components/Acessibilidade/OuvirPagina';
import useDialogo from '../../../../hooks/useDialogo';
import AnexarArquivo from './AnexarArquivo';
import AvisoEmergencia from './AvisoEmergencia';
import ChecklistSintomas from './ChecklistSintomas';
import EnviarAlertas from './EnviarAlertas';
import { Chip } from './Opcoes';
import QuandoAtender from './QuandoAtender';

const MOD_LABELS = { presencial: 'Presencial', online: 'Online', domiciliar: 'Domiciliar' };

const parseModalidades = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed.filter(Boolean); } catch {}
  return String(raw).split(',').map(s => s.trim()).filter(Boolean);
};

const EmergencyModal = ({
  show,
  onClose,
  onSubmit,
  profissionalInfo,
  sintomaMarcado,
  setSintomaMarcado,
  semSintomas,
  setSemSintomas,
  urgenciaConsultaModalidade,
  setUrgenciaConsultaModalidade,
  urgenciaDescricao,
  setUrgenciaDescricao,
  urgenciaArquivo,
  setUrgenciaArquivo,
  urgenciaHorario,
  setUrgenciaHorario,
  urgenciaModalidade,
  setUrgenciaModalidade,
  urgenciaDia,
  setUrgenciaDia,
  urgenciaTurno,
  urgenciaDias,
  toggleTurno,
  toggleDia,
  alertasDaUrgencia,
}) => {
  const dialogo = useDialogo(show, onClose);

  if (!show) return null;

  const modalidadesDisponiveis = parseModalidades(profissionalInfo?.modalidade);
  const getValor = (key) => {
    const raw = key === 'presencial' ? profissionalInfo?.valorPresencial
      : key === 'online' ? profissionalInfo?.valorOnline
      : key === 'domiciliar' ? profissionalInfo?.valorDomiciliar
      : null;
    const valor = raw || profissionalInfo?.valorConsulta;
    if (!valor || valor === 'A negociar' || Number(valor) <= 0) return 'A negociar';
    return `R$ ${Number(valor).toFixed(0)}`;
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 1000, padding: '16px'
    }}>
      <div {...dialogo} aria-label="Consulta urgente" style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
      }}>

        {/* Header */}
        <div style={{
          background: '#C2410C',
          padding: '24px',
          borderRadius: '12px 12px 0 0',
          position: 'relative'
        }}>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            style={{
              position: 'absolute', top: '14px', right: '16px',
              background: 'rgba(255,255,255,0.2)', border: 'none',
              color: 'white', fontSize: '18px', cursor: 'pointer',
              borderRadius: '6px', width: '28px', height: '28px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >×</button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div aria-hidden style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '8px', padding: '6px 10px', fontSize: '18px' }}>⚡</div>
            <span style={{ color: 'white', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
              CONSULTA URGENTE
            </span>
          </div>
          {!sintomaMarcado && <>
            <h2 style={{ color: 'white', fontSize: '22px', fontWeight: '700', margin: '0 0 8px', fontFamily: 'Figtree, sans-serif' }}>
              Conte o que está acontecendo
            </h2>
            <p style={{ color: 'white', fontSize: '13px', margin: 0, lineHeight: '1.55' }}>
              Profissionais disponíveis vão receber sua solicitação. Você recebe retorno em até 1 hora.
            </p>
          </>}
          <OuvirPagina style={{ marginTop: '12px', border: 'none' }} />
        </div>

        {sintomaMarcado && <AvisoEmergencia sintoma={sintomaMarcado} onCorrigir={() => setSintomaMarcado(null)} />}
        {!sintomaMarcado && !semSintomas && (
          <ChecklistSintomas onMarcar={setSintomaMarcado} onNenhum={() => setSemSintomas(true)} onFechar={onClose} />
        )}

        {/* Body */}
        {semSintomas && <form onSubmit={onSubmit} style={{ padding: '24px' }}>

          {/* Modalidade */}
          {modalidadesDisponiveis.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <p style={{ fontWeight: '600', fontSize: '14px', margin: '0 0 10px', color: '#1a1a1a', fontFamily: 'Figtree, sans-serif' }}>
                Modalidade da consulta <span style={{ color: '#B93C0A' }}>*</span>
              </p>
              <div role="group" aria-label="Modalidade da consulta" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {modalidadesDisponiveis.map((mod, i) => {
                  const key = String(mod).trim().toLowerCase();
                  return (
                    <Chip
                      key={i}
                      label={`${MOD_LABELS[key] || key} · ${getValor(key)}`}
                      selected={urgenciaConsultaModalidade === key}
                      onClick={() => setUrgenciaConsultaModalidade(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          <QuandoAtender
            modalidade={urgenciaModalidade} setModalidade={setUrgenciaModalidade}
            dia={urgenciaDia} setDia={setUrgenciaDia}
            horario={urgenciaHorario} setHorario={setUrgenciaHorario}
            turnos={urgenciaTurno} toggleTurno={toggleTurno}
            dias={urgenciaDias} toggleDia={toggleDia}
          />

          {/* Description */}
          <h3 style={{ fontSize: '15px', fontWeight: '600', margin: '0 0 4px', fontFamily: 'Figtree, sans-serif', color: '#1a1a1a' }}>
            Descreva sua situação
          </h3>
          <p style={{ color: '#666', fontSize: '13px', margin: '0 0 12px', lineHeight: '1.5' }}>
            Quanto mais detalhes, mais rápido um profissional pode avaliar e responder.
            Aqui atendemos casos como dor de dente, entorse, dor crônica e corte pequeno com pouco sangramento.
          </p>
          <label htmlFor="o-que-voce-esta-sentindo" style={{ fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px', color: '#1a1a1a' }}>
            O que você está sentindo? <span style={{ color: '#B93C0A' }}>*</span>
          </label>
          <textarea id="o-que-voce-esta-sentindo"
            value={urgenciaDescricao}
            onChange={(e) => setUrgenciaDescricao(e.target.value)}
            placeholder="Ex: torci o tornozelo ontem, está inchado e dói ao pisar. Já coloquei gelo e tomei dipirona."
            required
            style={{
              width: '100%', padding: '12px', borderRadius: '8px',
              border: '1px solid #ddd', minHeight: '100px', fontSize: '14px',
              resize: 'vertical', boxSizing: 'border-box', lineHeight: '1.5',
              fontFamily: 'Figtree, sans-serif', color: '#333', outline: 'none'
            }}
          />
          <Ditar campo="o que você está sentindo" valor={urgenciaDescricao} onMudar={setUrgenciaDescricao} />

          <AnexarArquivo arquivo={urgenciaArquivo} onEscolher={setUrgenciaArquivo} />

          {alertasDaUrgencia && <EnviarAlertas {...alertasDaUrgencia} />}

          {/* SAMU */}
          <div style={{
            background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '8px',
            padding: '12px 14px', margin: '16px 0 20px', display: 'flex', gap: '10px', alignItems: 'flex-start'
          }}>
            <span style={{ color: '#3B82F6', fontSize: '15px', marginTop: '1px', flexShrink: 0 }}>ℹ</span>
            <p style={{ color: '#1D4ED8', fontSize: '13px', margin: 0, lineHeight: '1.55' }}>
              Em emergências com risco de vida, ligue <strong>192 (SAMU)</strong>. Se piorar ou surgir um sintoma da lista anterior, não espere a resposta.
            </p>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ background: 'none', border: 'none', fontSize: '14px', cursor: 'pointer', color: '#555', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'Figtree, sans-serif' }}
            >
              ← Voltar
            </button>
            <button
              type="submit"
              style={{
                background: 'none', border: '1.5px solid #E8611A',
                color: '#B93C0A', padding: '10px 20px', borderRadius: '8px',
                fontSize: '14px', fontWeight: '500', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
                fontFamily: 'Figtree, sans-serif', transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#C2410C'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#B93C0A'; }}
            >
              ⚡ Enviar urgência
            </button>
          </div>
        </form>}
      </div>
    </div>
  );
};

export default EmergencyModal;
