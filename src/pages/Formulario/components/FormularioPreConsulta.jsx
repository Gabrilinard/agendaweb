import { Send } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotification } from '../../../contexts/NotificationContext';
import { PERGUNTAS_DO_PERFIL, primeiroErro, respostasPorGrupo, somenteRespostasDe, temResposta } from '../../../utils/perguntas';
import { chaveDoRascunho } from '../../../utils/rascunho';
import useEnvioFormulario from '../hooks/useEnvioFormulario';
import usePreenchimento from '../hooks/usePreenchimento';
import { Actions, Aviso, AvisoRascunho, BotaoDeTexto, Button } from '../style';
import ConfirmarSaude from './ConfirmarSaude';
import ContarMais from './ContarMais';
import ExamesDaConsulta from './ExamesDaConsulta';
import GuardarSaude from './GuardarSaude';
import Secoes from './Secoes';

const FormularioPreConsulta = ({ tipo, formulario, consulta, perfil, onGuardarPerfil }) => {
  const { secoes, mensagem = 'Formulário enviado com sucesso!', convite, rotuloDoAnexo, ...tipos } = formulario;
  const { user } = useAuth();
  const { error: showError, warning } = useNotification();
  const { enviando, enviar } = useEnvioFormulario({ ...tipos, ...consulta });
  const preenchimento = usePreenchimento({ secoes, perfil, chave: chaveDoRascunho(user.id, tipo, consulta.profissionalId) });
  const { respostas, basico, complemento, mostrarSaude, podeConfirmarSaude } = preenchimento;
  const [aberto, setAberto] = useState(() => temResposta(complemento, respostas));
  const [guardar, setGuardar] = useState(Boolean(perfil));
  const [anexo, setAnexo] = useState(null);
  const [exames, setExames] = useState([]);

  const aoEnviar = async () => {
    if (guardar && mostrarSaude) {
      await onGuardarPerfil(somenteRespostasDe(PERGUNTAS_DO_PERFIL, { ...perfil?.respostas, ...respostas }))
        .catch(() => warning('O formulário foi enviado, mas não conseguimos guardar suas respostas de saúde.'));
    }
    preenchimento.esquecerRascunho();
  };

  const handleSubmit = (evento) => {
    evento.preventDefault();
    const erro = preenchimento.erro();
    if (erro) {
      if (primeiroErro(complemento, respostas)) setAberto(true);
      showError(erro);
      return;
    }
    enviar({ respostas: respostasPorGrupo(secoes, respostas), anexo, exames, mensagem, aoEnviar });
  };

  const perguntas = { respostas, onResponder: preenchimento.responder, onMarcar: preenchimento.marcar };

  return (
    <form onSubmit={handleSubmit}>
      {preenchimento.recuperado && (
        <Aviso role="status">
          Recuperamos o que você já tinha preenchido.
          <BotaoDeTexto type="button" onClick={preenchimento.recomecar}>Começar do zero</BotaoDeTexto>
        </Aviso>
      )}

      {podeConfirmarSaude && (
        <ConfirmarSaude
          secoes={preenchimento.secoesDoPerfil}
          respostas={preenchimento.saudeGuardada}
          atualizadoEm={perfil.atualizadoEm}
          escolha={preenchimento.saude}
          onEscolher={preenchimento.confirmarSaude}
        />
      )}
      <Secoes secoes={basico} {...perguntas} />
      {mostrarSaude && <GuardarSaude jaTemPerfil={Boolean(perfil)} marcado={guardar} onMudar={setGuardar} />}

      <ContarMais aberto={aberto} onAlternar={() => setAberto(!aberto)} convite={convite}>
        <Secoes secoes={complemento} {...perguntas} />
      </ContarMais>
      <ExamesDaConsulta anexo={anexo} onAnexar={setAnexo} rotuloDoAnexo={rotuloDoAnexo} escolhidos={exames} onEscolher={setExames} />

      <Actions>
        <AvisoRascunho>O que você escreve fica salvo neste aparelho por 24 horas, até você enviar ou sair da conta.</AvisoRascunho>
        <Button type="submit" disabled={enviando}>
          {enviando ? 'Enviando...' : <><Send size={15} /> Enviar Formulário</>}
        </Button>
      </Actions>
    </form>
  );
};

export default FormularioPreConsulta;
