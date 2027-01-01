import { useState } from 'react';
import usePerfilSaude from '../../../hooks/usePerfilSaude';
import { PERGUNTAS_DOS_ALERTAS } from '../../../utils/alertasSaude';
import { respostasPorGrupo, saudeGeralCom, somenteRespostasDe, temResposta } from '../../../utils/perguntas';
import { createFormulario } from '../../Formulario/api';

const SECOES = [saudeGeralCom(...PERGUNTAS_DOS_ALERTAS)];

// A urgência não tem formulário. Se o paciente quiser, os alertas do perfil dele vão como um, bem curto.
const useAlertasDaUrgencia = (user, aberta) => {
  const { perfil } = usePerfilSaude({ ativo: Boolean(user) && aberta });
  const [marcado, setMarcado] = useState(false);
  const respostas = somenteRespostasDe(SECOES, perfil?.respostas || {});
  const temAlertas = temResposta(SECOES, respostas);

  return {
    opcao: temAlertas ? { secoes: SECOES, respostas, marcado, onMudar: setMarcado } : null,
    desmarcar: () => setMarcado(false),
    enviar: async (reservaId) => {
      if (!temAlertas || !marcado) return;
      await createFormulario({
        reservaIds: [reservaId],
        tipoFormulario: 'urgencia',
        usuarioId: user.id,
        conteudo: respostasPorGrupo(SECOES, respostas),
      });
    },
  };
};

export default useAlertasDaUrgencia;
