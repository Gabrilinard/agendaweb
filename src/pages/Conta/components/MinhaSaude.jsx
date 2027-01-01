import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useNotification } from '../../../contexts/NotificationContext';
import usePerfilSaude from '../../../hooks/usePerfilSaude';
import { formatarDataExibicao } from '../../../utils/formatters';
import { PERGUNTAS_DO_PERFIL, primeiroErro, somenteRespostasDe, temResposta } from '../../../utils/perguntas';
import ResumoRespostas from '../../Formulario/components/ResumoRespostas';
import Secoes from '../../Formulario/components/Secoes';
import useRespostas from '../../Formulario/hooks/useRespostas';
import { Actions, Aviso, BotaoDeTexto, Button, Explicacao, SectionTitle } from '../../Formulario/style';
import { CartaoSaude } from '../style';

// Aqui a pessoa guarda o que quiser: nenhuma pergunta é obrigatória, só o detalhe de um "Sim".
const PERGUNTAS = PERGUNTAS_DO_PERFIL.map((secao) => ({
  ...secao,
  perguntas: secao.perguntas.map((pergunta) => ({ ...pergunta, obrigatoria: false })),
}));

const EditarSaude = ({ iniciais, onGuardar, onCancelar }) => {
  const { error: showError, success } = useNotification();
  const { respostas, responder, marcar } = useRespostas(iniciais);
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    const erro = temResposta(PERGUNTAS, respostas) ? primeiroErro(PERGUNTAS, respostas) : 'Responda pelo menos uma pergunta.';
    if (erro) { showError(erro); return; }

    setSalvando(true);
    try {
      await onGuardar(somenteRespostasDe(PERGUNTAS, respostas));
      success('Perfil de saúde guardado.');
      onCancelar();
    } catch (falha) {
      showError(falha.response?.data?.error || 'Erro ao guardar seu perfil de saúde.');
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Secoes secoes={PERGUNTAS} respostas={respostas} onResponder={responder} onMarcar={marcar} />
      <Explicacao style={{ margin: '14px 0 0' }}>Ao guardar, você autoriza o Agende Aqui a usar estas respostas para preencher seus próximos formulários.</Explicacao>
      <Actions>
        <BotaoDeTexto type="button" onClick={onCancelar}>Cancelar</BotaoDeTexto>
        <Button type="submit" disabled={salvando}>{salvando ? 'Guardando...' : 'Guardar'}</Button>
      </Actions>
    </form>
  );
};

const ConfirmarExclusao = ({ onApagar, onCancelar }) => (
  <Aviso role="alert">
    Apagar suas respostas guardadas? Os formulários que você já enviou continuam com os profissionais.
    <span>
      <BotaoDeTexto type="button" onClick={onApagar}>Sim, apagar</BotaoDeTexto>
      <BotaoDeTexto type="button" onClick={onCancelar}>Cancelar</BotaoDeTexto>
    </span>
  </Aviso>
);

const MinhaSaude = () => {
  const { error: showError, success } = useNotification();
  const { perfil, carregando, guardar, apagar } = usePerfilSaude();
  const [editando, setEditando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const { state } = useLocation();
  const cartao = useRef(null);

  useEffect(() => {
    if (carregando || state?.irPara !== 'minha-saude') return;
    setEditando(true);
    cartao.current?.scrollIntoView();
  }, [carregando, state?.irPara]);

  const handleApagar = async () => {
    try {
      await apagar();
      success('Perfil de saúde apagado.');
    } catch {
      showError('Erro ao apagar seu perfil de saúde.');
    } finally {
      setConfirmando(false);
    }
  };

  if (carregando) return null;

  return (
    <CartaoSaude ref={cartao} aria-label="Minha saúde">
      <SectionTitle as="h2">Minha saúde</SectionTitle>
      <Explicacao>
        {perfil
          ? `Atualizado em ${formatarDataExibicao(new Date(perfil.atualizadoEm))}. Só você vê esta parte, e ela preenche seus próximos formulários.`
          : 'Guarde doenças, alergias e remédios uma vez e não digite de novo a cada consulta. É opcional, e só você vê esta parte.'}
      </Explicacao>
      {editando ? (
        <EditarSaude iniciais={perfil?.respostas} onGuardar={guardar} onCancelar={() => setEditando(false)} />
      ) : (
        <>
          {perfil && <ResumoRespostas secoes={PERGUNTAS} respostas={perfil.respostas} />}
          {confirmando && <ConfirmarExclusao onApagar={handleApagar} onCancelar={() => setConfirmando(false)} />}
          <Actions>
            {perfil && <BotaoDeTexto type="button" onClick={() => setConfirmando(true)}>Apagar</BotaoDeTexto>}
            <Button type="button" onClick={() => setEditando(true)}>{perfil ? 'Mudar respostas' : 'Preencher'}</Button>
          </Actions>
        </>
      )}
    </CartaoSaude>
  );
};

export default MinhaSaude;
