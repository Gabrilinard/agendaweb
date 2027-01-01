import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../../contexts/NotificationContext';
import { agendarService } from '../services/api';
import { respostasSemSintomas } from '../../../utils/sintomasAlerta';
import { formatarDataBrasil } from '../utils/formatters';
import useAlertasDaUrgencia from './useAlertasDaUrgencia';

export const useEmergencia = (user, nomeProfissional, profissionalInfo) => {
  const { success, error: showError, warning } = useNotification();
  const navigate = useNavigate();
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const alertas = useAlertasDaUrgencia(user, showEmergencyModal);
  const [sintomaMarcado, setSintomaMarcado] = useState(null);
  const [semSintomas, setSemSintomas] = useState(false);
  const [urgenciaDescricao, setUrgenciaDescricao] = useState('');
  const [urgenciaHorario, setUrgenciaHorario] = useState('');
  const [urgenciaArquivo, setUrgenciaArquivo] = useState(null);
  const [urgenciaModalidade, setUrgenciaModalidade] = useState('profissional_escolhe');
  const [urgenciaDia, setUrgenciaDia] = useState('');
  const [urgenciaTurno, setUrgenciaTurno] = useState([]);
  const [urgenciaDias, setUrgenciaDias] = useState([]);
  const [urgenciaConsultaModalidade, setUrgenciaConsultaModalidade] = useState('');

  // Os sintomas podem mudar: a cada abertura, a pessoa responde de novo.
  const abrirUrgencia = () => {
    setSintomaMarcado(null);
    setSemSintomas(false);
    alertas.desmarcar();
    setShowEmergencyModal(true);
  };

  const getValorModalidade = (key) => {
    if (!profissionalInfo || !key) return '';
    if (key === 'presencial') return profissionalInfo.valorPresencial || profissionalInfo.valorConsulta || '';
    if (key === 'online') return profissionalInfo.valorOnline || profissionalInfo.valorConsulta || '';
    if (key === 'domiciliar') return profissionalInfo.valorDomiciliar || profissionalInfo.valorConsulta || '';
    return '';
  };

  const toggleItem = (setter, list, item) => {
    setter(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  };

  const handleEmergencySubmit = async (e) => {
    e.preventDefault();
    if (!user || !semSintomas) return;

    if (!urgenciaDescricao) {
      showError('Por favor, descreva o motivo da urgência.');
      return;
    }

    if (!urgenciaConsultaModalidade) {
      showError('Por favor, escolha a modalidade da consulta.');
      return;
    }

    if (urgenciaModalidade === 'paciente_escolhe' && !urgenciaDia) {
      showError('Por favor, informe o dia preferencial.');
      return;
    }

    const now = new Date();
    const nowH = String(now.getHours()).padStart(2, '0');
    const nowM = String(now.getMinutes()).padStart(2, '0');

    const dia = urgenciaModalidade === 'paciente_escolhe'
      ? urgenciaDia
      : formatarDataBrasil(now);

    const horario = urgenciaModalidade === 'paciente_escolhe'
      ? (urgenciaHorario || `${nowH}:${nowM}`)
      : `${nowH}:${nowM}`;

    // Append turno/dias preferences to description for option 1
    let descricaoFinal = urgenciaDescricao;
    let turnoStr = '';
    if (urgenciaModalidade === 'profissional_escolhe') {
      const turnoLabels = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };
      const diasLabels = { seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado' };
      turnoStr = urgenciaTurno.map(t => turnoLabels[t]).join(', ');
      const diasStr = urgenciaDias.map(d => diasLabels[d]).join(', ');
      if (turnoStr) descricaoFinal += `\n\nTurno preferencial: ${turnoStr}`;
      if (diasStr) descricaoFinal += `\nDias preferidos: ${diasStr}`;
    }

    const formData = new FormData();
    formData.append('nome', user.nome);
    formData.append('sobrenome', user.sobrenome);
    formData.append('email', user.email);
    formData.append('telefone', user.telefone);
    formData.append('dia', dia);
    formData.append('horario', horario);
    formData.append('horarioFinal', '00:00');
    formData.append('qntd_pessoa', 1);
    formData.append('usuario_id', user.id);
    formData.append('nomeProfissional', nomeProfissional || null);
    formData.append('status', 'pendente');
    formData.append('is_urgente', true);
    formData.append('alertas_triagem', JSON.stringify(respostasSemSintomas()));
    formData.append('descricao_urgencia', descricaoFinal);
    formData.append('modalidade_urgencia', urgenciaModalidade);
    if (turnoStr) formData.append('turno_urgencia', turnoStr);
    formData.append('modalidade', urgenciaConsultaModalidade);
    formData.append('valor', getValorModalidade(urgenciaConsultaModalidade));

    if (urgenciaArquivo) {
      formData.append('arquivo_urgencia', urgenciaArquivo);
    }

    try {
      const { data } = await agendarService.createEmergencia(formData);
      await alertas.enviar(data.id)
        .catch(() => warning('A urgência foi enviada, mas suas respostas de saúde não foram. Conte ao profissional.'));
      success('Solicitação de emergência enviada com sucesso!');
      setShowEmergencyModal(false);
      setUrgenciaDescricao('');
      setUrgenciaHorario('');
      setUrgenciaArquivo(null);
      setUrgenciaModalidade('profissional_escolhe');
      setUrgenciaDia('');
      setUrgenciaTurno([]);
      setUrgenciaDias([]);
      setUrgenciaConsultaModalidade('');
      navigate('/minhas-consultas');
    } catch (error) {
      console.error('Erro ao enviar emergência:', error);
      showError(error.response?.data?.error || 'Erro ao enviar solicitação de emergência.');
    }
  };

  return {
    showEmergencyModal,
    setShowEmergencyModal,
    abrirUrgencia,
    sintomaMarcado,
    setSintomaMarcado,
    semSintomas,
    setSemSintomas,
    alertasDaUrgencia: alertas.opcao,
    urgenciaDescricao,
    setUrgenciaDescricao,
    urgenciaHorario,
    setUrgenciaHorario,
    urgenciaArquivo,
    setUrgenciaArquivo,
    urgenciaModalidade,
    setUrgenciaModalidade,
    urgenciaDia,
    setUrgenciaDia,
    urgenciaTurno,
    urgenciaDias,
    urgenciaConsultaModalidade,
    setUrgenciaConsultaModalidade,
    toggleTurno: (item) => toggleItem(setUrgenciaTurno, urgenciaTurno, item),
    toggleDia: (item) => toggleItem(setUrgenciaDias, urgenciaDias, item),
    handleEmergencySubmit
  };
};
