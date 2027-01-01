import { X } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import AvisoAgendaFechada from '../../../components/AvisoAgendaFechada';
import useDialogo from '../../../hooks/useDialogo';
import { periodoFechadoEm } from '../../../utils/agendaFechada';
import {
  CloseBtn,
  DPWrapper,
  Drawer,
  DrawerHeader,
  DrawerTitle,
  FieldLabel,
  FieldSelect,
  Overlay,
  SaveBtn,
} from '../styles';

const EditDrawer = ({
  open,
  onClose,
  novaData,
  setNovaData,
  novoHorario,
  setNovoHorario,
  horariosDisponiveis = [],
  agendaFechada = [],
  carregandoHorarios = false,
  onSalvar,
}) => {
  const semHorarios = !carregandoHorarios && horariosDisponiveis.length === 0;

  const dialogo = useDialogo(open, onClose);

  return (
    <>
      <Overlay $open={open} onClick={onClose} />
      <Drawer $open={open} {...dialogo} aria-label="Editar consulta">
        <DrawerHeader>
          <DrawerTitle>Editar consulta</DrawerTitle>
          <CloseBtn onClick={onClose} aria-label="Fechar"><X size={20} /></CloseBtn>
        </DrawerHeader>

        <AvisoAgendaFechada periodos={agendaFechada} />

        <div>
          <FieldLabel htmlFor="nova-data">Data</FieldLabel>
          <DPWrapper>
            <DatePicker
              id="nova-data"
              selected={novaData}
              onChange={d => d && setNovaData(d)}
              minDate={new Date()}
              filterDate={(data) => !periodoFechadoEm(data, agendaFechada)}
              dateFormat="dd/MM/yyyy"
              locale="pt-BR"
              showPopperArrow={false}
            />
          </DPWrapper>
        </div>

        <div>
          <FieldLabel htmlFor="horario">Horário</FieldLabel>
          <FieldSelect id="horario"
            value={novoHorario}
            onChange={(e) => setNovoHorario(e.target.value)}
            disabled={carregandoHorarios || semHorarios}
          >
            {carregandoHorarios ? (
              <option value="">Carregando horários…</option>
            ) : semHorarios ? (
              <option value="">Nenhum horário disponível neste dia</option>
            ) : (
              <>
                <option value="">Selecione um horário</option>
                {horariosDisponiveis.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </>
            )}
          </FieldSelect>
        </div>

        <SaveBtn onClick={onSalvar}>Salvar alteração</SaveBtn>
      </Drawer>
    </>
  );
};

export default EditDrawer;
