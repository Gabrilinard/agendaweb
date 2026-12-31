import { CalendarOff } from 'lucide-react';
import styled from 'styled-components';
import { descreverPeriodo } from '../../utils/agendaFechada';

const Caixa = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
  padding: 14px 18px;
  border: 1.5px solid #FBD9A5;
  border-radius: 12px;
  background: #FFF7F0;
  color: #7A4100;
  font: 14px/1.5 Figtree, sans-serif;
  svg { flex-shrink: 0; margin-top: 2px; }
  p { margin: 0; }
`;

const AvisoAgendaFechada = ({ periodos = [] }) => {
  if (!periodos.length) return null;
  return (
    <Caixa role="status">
      <CalendarOff size={20} aria-hidden="true" />
      <div>
        {periodos.map((periodo) => (
          <p key={periodo.inicio}><strong>Agenda fechada {descreverPeriodo(periodo)}</strong></p>
        ))}
        <p>O profissional não atende nesses dias. Escolha outra data.</p>
      </div>
    </Caixa>
  );
};

export default AvisoAgendaFechada;
