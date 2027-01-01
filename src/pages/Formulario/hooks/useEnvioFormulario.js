import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { putExamesDaConsulta } from '../../../api/exames';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotification } from '../../../contexts/NotificationContext';
import { createFormulario, createReserva } from '../api';

const comAnexo = ({ reservaIds, conteudo, ...dados }, anexo) => {
  const formData = new FormData();
  Object.entries(dados).forEach(([campo, valor]) => formData.append(campo, valor));
  formData.append('reservaIds', JSON.stringify(reservaIds));
  formData.append('conteudo', JSON.stringify(conteudo));
  formData.append('exame_anexo', anexo);
  return formData;
};

const useEnvioFormulario = ({
  tipoFormulario, tipoProfissional = tipoFormulario, tipoAtendimento,
  nomeProfissional, profissionalId, reservaIds, pendingReservas = [],
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { success, error: showError } = useNotification();
  const [enviando, setEnviando] = useState(false);
  // Guarda as consultas já criadas: se só o formulário falhar, tentar de novo não marca outra vez.
  const consultas = useRef([reservaIds].flat().filter(Boolean));
  const compartilhou = useRef(false);
  const atendimento = tipoAtendimento ? { tipoAtendimento } : {};

  const marcarConsultas = async () => {
    const criadas = await Promise.all(pendingReservas.map(({ dia, horario, horarioFinal, modalidade, valor }) => createReserva({
      nome: user.nome, sobrenome: user.sobrenome, email: user.email, telefone: user.telefone || '',
      usuario_id: user.id, qntd_pessoa: 1,
      nomeProfissional: nomeProfissional || null, profissional_id: profissionalId || null,
      dia, horario, horarioFinal, modalidade, valor,
    })));
    consultas.current = criadas.map(({ data }) => data?.id).filter(Boolean);
  };

  // Numa nova tentativa, envia a lista mesmo vazia: a pessoa pode ter desmarcado os exames.
  const compartilharExames = async (exames) => {
    if (!exames.length && !compartilhou.current) return;
    compartilhou.current = true;
    await Promise.all(consultas.current.map((id) => putExamesDaConsulta(id, exames)));
  };

  const enviar = async ({ respostas, anexo, exames = [], mensagem, aoEnviar }) => {
    setEnviando(true);
    try {
      if (!consultas.current.length) await marcarConsultas();
      if (!consultas.current.length) {
        showError('Não foi possível identificar a reserva vinculada a este formulário.');
        return;
      }

      await compartilharExames(exames);
      const dados = {
        reservaIds: consultas.current,
        tipoFormulario,
        ...atendimento,
        usuarioId: user.id,
        conteudo: {
          profissional: nomeProfissional || null,
          tipoProfissional,
          ...atendimento,
          reservaIds: consultas.current,
          paciente: { id: user.id, nome: user.nome, sobrenome: user.sobrenome, email: user.email, telefone: user.telefone },
          ...respostas,
          createdAt: new Date().toISOString(),
        },
      };
      await createFormulario(anexo ? comAnexo(dados, anexo) : dados);
      await aoEnviar?.();
      success(mensagem);
      navigate('/minhas-consultas');
    } catch (erro) {
      console.error(erro);
      showError(erro.response?.data?.error || 'Erro ao enviar o formulário. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return { enviando, enviar };
};

export default useEnvioFormulario;
