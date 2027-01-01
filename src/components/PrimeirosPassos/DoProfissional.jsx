import { useEffect, useState } from 'react';
import client from '../../api/client';
import PrimeirosPassos from './index';
import { itensDoProfissional, PASSOS_DO_PROFISSIONAL } from './conteudo';

const PrimeirosPassosDoProfissional = ({ user, irPara, style }) => {
  const [dados, setDados] = useState(null);

  useEffect(() => {
    client.get(`/usuarios/solicitarDados/${user.id}`)
      .then(({ data }) => setDados(data))
      .catch((erro) => console.error('Erro ao buscar o perfil:', erro));
  }, [user.id]);

  return (
    <PrimeirosPassos
      pessoaId={user.id}
      perfil="profissional"
      passos={PASSOS_DO_PROFISSIONAL}
      itens={dados && itensDoProfissional(dados)}
      onIr={irPara}
      onCompletar={irPara}
      style={style}
    />
  );
};

export default PrimeirosPassosDoProfissional;
