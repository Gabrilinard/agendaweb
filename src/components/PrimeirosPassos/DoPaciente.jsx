import { useNavigate } from 'react-router-dom';
import usePerfilSaude from '../../hooks/usePerfilSaude';
import PrimeirosPassos from './index';
import { itensDoPaciente, PASSOS_DO_PACIENTE } from './conteudo';

const PrimeirosPassosDoPaciente = ({ user, style }) => {
  const navigate = useNavigate();
  const { perfil, carregando } = usePerfilSaude();

  return (
    <PrimeirosPassos
      pessoaId={user.id}
      perfil="paciente"
      passos={PASSOS_DO_PACIENTE}
      itens={carregando ? null : itensDoPaciente(user, perfil)}
      onIr={navigate}
      onCompletar={(irPara) => navigate('/Conta', { state: { irPara } })}
      style={style}
    />
  );
};

export default PrimeirosPassosDoPaciente;
