import { Edit2, FileText, FolderOpen, X } from 'lucide-react';
import { situacaoDoFormulario } from '../../../utils/formularioDaConsulta';
import { ActionBtn, ActionsRow } from '../styles';

const AcoesDaConsulta = ({ consulta, isPaciente, podeMudar, podeEditar, onVerFormulario, onVerExames, onEditar, onCancelar }) => {
  const faltaPreencher = isPaciente && situacaoDoFormulario(consulta) === 'pendente';

  return (
    <ActionsRow>
      <ActionBtn onClick={() => onVerFormulario(consulta)}>
        <FileText size={14} /> {faltaPreencher ? 'Preencher formulário' : 'Ver formulário'}
      </ActionBtn>
      {isPaciente && (
        <ActionBtn onClick={() => onVerExames(consulta)}>
          <FolderOpen size={14} /> Exames
        </ActionBtn>
      )}
      {podeEditar && (
        <ActionBtn onClick={() => onEditar(consulta)}>
          <Edit2 size={14} /> Editar
        </ActionBtn>
      )}
      {podeMudar && (
        <ActionBtn $danger onClick={() => onCancelar(consulta.id)}>
          <X size={14} /> Cancelar
        </ActionBtn>
      )}
    </ActionsRow>
  );
};

export default AcoesDaConsulta;
