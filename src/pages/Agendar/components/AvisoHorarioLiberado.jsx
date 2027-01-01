import { CalendarClock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import EditDrawer from '../../MinhasConsultas/components/EditDrawer';
import { useEditConsulta } from '../../MinhasConsultas/hooks/useEditConsulta';

const Caixa = styled.section`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: #FFF7F0;
  border: 1.5px solid #FBD9A5;
  border-radius: 12px;
  font-family: 'Figtree', sans-serif;
  color: #7A4100;
`;

const Texto = styled.div`
  flex: 1 1 260px;

  h2 { margin: 0; font-size: 15px; font-weight: 700; }
  p { margin: 2px 0 0; font-size: 13px; }
`;

const Botao = styled.button`
  padding: 11px 18px;
  border: none;
  border-radius: 10px;
  background: #C2410C;
  color: white;
  font: 700 13.5px 'Figtree', sans-serif;
  cursor: pointer;
`;

const AvisoHorarioLiberado = ({ consulta }) => {
  const navigate = useNavigate();
  const edicao = useEditConsulta({ onSaved: () => navigate('/minhas-consultas') });

  return (
    <>
      <Caixa aria-label="Horário liberado">
        <CalendarClock size={26} aria-hidden />
        <Texto>
          <h2>Seu horário foi liberado</h2>
          <p>
            {consulta
              ? 'Troque o dia e a hora desta consulta, sem preencher tudo de novo. Se preferir, marque outra abaixo.'
              : 'Escolha abaixo um novo dia e horário para marcar sua consulta.'}
          </p>
        </Texto>
        {consulta && <Botao type="button" onClick={() => edicao.handleEditar(consulta)}>Escolher outro horário</Botao>}
      </Caixa>
      <EditDrawer
        open={edicao.editDrawerOpen}
        onClose={() => edicao.setEditDrawerOpen(false)}
        novaData={edicao.novaData}
        setNovaData={edicao.setNovaData}
        novoHorario={edicao.novoHorario}
        setNovoHorario={edicao.setNovoHorario}
        horariosDisponiveis={edicao.horariosDisponiveis}
        agendaFechada={edicao.agendaFechada}
        carregandoHorarios={edicao.carregandoHorarios}
        onSalvar={edicao.handleSalvar}
      />
    </>
  );
};

export default AvisoHorarioLiberado;
