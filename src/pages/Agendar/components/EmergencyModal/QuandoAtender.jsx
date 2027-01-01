import { formatarDataBrasil } from '../../../../utils/formatters';
import { Chip, OptionCard } from './Opcoes';

const TURNOS = [
  { key: 'manha', label: 'Manhã (6h–12h)' },
  { key: 'tarde', label: 'Tarde (12h–18h)' },
  { key: 'noite', label: 'Noite (18h–22h)' },
];

const DIAS = [
  { key: 'seg', label: 'Seg' },
  { key: 'ter', label: 'Ter' },
  { key: 'qua', label: 'Qua' },
  { key: 'qui', label: 'Qui' },
  { key: 'sex', label: 'Sex' },
  { key: 'sab', label: 'Sáb' },
];

const QuandoAtender = ({ modalidade, setModalidade, dia, setDia, horario, setHorario, turnos, toggleTurno, dias, toggleDia }) => {
  const pacienteEscolhe = modalidade === 'paciente_escolhe';

  return (
    <>
      <p style={{ fontWeight: '600', fontSize: '14px', margin: '0 0 10px', color: '#1a1a1a', fontFamily: 'Figtree, sans-serif' }}>
        Quando você quer ser atendido?
      </p>
      <div role="group" aria-label="Quando você quer ser atendido?" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <OptionCard
          selected={!pacienteEscolhe}
          onClick={() => setModalidade('profissional_escolhe')}
          icon="🩺"
          title="Profissional encaixa"
          description="Informe sua disponibilidade e o profissional encontra o melhor horário."
        />
        <OptionCard
          selected={pacienteEscolhe}
          onClick={() => setModalidade('paciente_escolhe')}
          icon="📅"
          title="Eu escolho o dia"
          description="Prefiro um dia específico. O profissional confirma o horário."
        />
      </div>

      {!pacienteEscolhe && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ fontSize: '13px', fontWeight: '600', margin: '0 0 8px', color: '#1a1a1a', fontFamily: 'Figtree, sans-serif' }}>
            Turno preferencial <span style={{ color: '#666', fontWeight: 400 }}>(opcional)</span>
          </p>
          <div role="group" aria-label="Turno preferencial" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {TURNOS.map(t => (
              <Chip
                key={t.key}
                label={t.label}
                selected={turnos.includes(t.key)}
                onClick={() => toggleTurno(t.key)}
              />
            ))}
          </div>

          <p style={{ fontSize: '13px', fontWeight: '600', margin: '0 0 8px', color: '#1a1a1a', fontFamily: 'Figtree, sans-serif' }}>
            Melhores dias <span style={{ color: '#666', fontWeight: 400 }}>(opcional)</span>
          </p>
          <div role="group" aria-label="Melhores dias" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {DIAS.map(d => (
              <Chip
                key={d.key}
                label={d.label}
                selected={dias.includes(d.key)}
                onClick={() => toggleDia(d.key)}
              />
            ))}
          </div>
        </div>
      )}

      {pacienteEscolhe && (
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="dia-preferencial" style={{ fontSize: '14px', fontWeight: '500', display: 'block', marginBottom: '8px', color: '#1a1a1a' }}>
            Dia preferencial <span style={{ color: '#B93C0A' }}>*</span>
          </label>
          <input id="dia-preferencial"
            type="date"
            value={dia}
            onChange={(e) => setDia(e.target.value)}
            min={formatarDataBrasil(new Date())}
            required={pacienteEscolhe}
            style={{
              width: '100%', padding: '11px 12px', borderRadius: '8px',
              border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box',
              fontFamily: 'Figtree, sans-serif', outline: 'none', color: '#333'
            }}
          />
          <label htmlFor="horario-preferencial" style={{ fontSize: '14px', fontWeight: '500', display: 'block', margin: '12px 0 8px', color: '#1a1a1a' }}>
            Horário preferencial <span style={{ color: '#666', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input id="horario-preferencial"
            type="time"
            value={horario}
            onChange={(e) => setHorario(e.target.value)}
            style={{
              width: '100%', padding: '11px 12px', borderRadius: '8px',
              border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box',
              fontFamily: 'Figtree, sans-serif', outline: 'none', color: '#333'
            }}
          />
        </div>
      )}
    </>
  );
};

export default QuandoAtender;
