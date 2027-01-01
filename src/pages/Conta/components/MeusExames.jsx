import { useState } from 'react';
import ListaDeExames from '../../../components/Exames/ListaDeExames';
import NovoExame from '../../../components/Exames/NovoExame';
import { Detalhe } from '../../../components/Exames/style';
import { useNotification } from '../../../contexts/NotificationContext';
import useAbrirExame from '../../../hooks/useAbrirExame';
import useExames from '../../../hooks/useExames';
import { formatarDataExibicao } from '../../../utils/formatters';
import AnexoExame from '../../Formulario/components/AnexoExame';
import { Actions, Aviso, BotaoDeTexto, Button, Explicacao, SectionTitle } from '../../Formulario/style';
import { CartaoSaude } from '../style';

const AdicionarExame = ({ onGuardar, onFechar }) => {
  const [arquivo, setArquivo] = useState(null);

  return (
    <>
      <AnexoExame arquivo={arquivo} onEscolher={setArquivo} rotulo="Arquivo do exame" dica="PNG, JPG ou PDF até 10 MB" />
      <NovoExame arquivo={arquivo} onCancelar={onFechar} onGuardar={async (dados) => { await onGuardar(dados); onFechar(); }} />
    </>
  );
};

const Exame = ({ exame, nome, onApagar, onParar }) => {
  const abrir = useAbrirExame();
  const [confirmando, setConfirmando] = useState(false);
  const data = formatarDataExibicao(exame.dataExame);

  return (
    <>
      <span>{data}</span>
      <BotaoDeTexto type="button" onClick={() => abrir(exame.id)} aria-label={`Ver ${nome}, ${data}`}>Ver</BotaoDeTexto>
      <BotaoDeTexto type="button" onClick={() => setConfirmando(true)} aria-label={`Apagar ${nome}, ${data}`}>Apagar</BotaoDeTexto>
      {exame.compartilhadoCom.map(({ reservaId, profissional, dia }) => (
        <Detalhe key={reservaId}>
          {`${profissional} pode ver (consulta${dia ? ` de ${formatarDataExibicao(dia)}` : ''}) `}
          <BotaoDeTexto type="button" onClick={() => onParar(exame.id, reservaId)}>Parar de compartilhar</BotaoDeTexto>
        </Detalhe>
      ))}
      {confirmando && (
        <Aviso role="alert" style={{ flex: '1 1 100%' }}>
          Apagar este exame? Quem podia ver também deixa de ver.
          <span>
            <BotaoDeTexto type="button" onClick={() => onApagar(exame.id)}>Sim, apagar</BotaoDeTexto>
            <BotaoDeTexto type="button" onClick={() => setConfirmando(false)}>Cancelar</BotaoDeTexto>
          </span>
        </Aviso>
      )}
    </>
  );
};

const MeusExames = () => {
  const { error: showError, success } = useNotification();
  const { exames, carregando, falhou, guardar, apagar, pararDeCompartilhar } = useExames();
  const [adicionando, setAdicionando] = useState(false);

  const avisando = (acao, sucesso, falha) => async (...argumentos) => {
    try {
      await acao(...argumentos);
      success(sucesso);
    } catch {
      showError(falha);
    }
  };
  const handleApagar = avisando(apagar, 'Exame apagado.', 'Erro ao apagar o exame.');
  const handleParar = avisando(pararDeCompartilhar, 'O profissional não vê mais este exame.', 'Erro ao parar de compartilhar.');

  if (carregando) return null;

  return (
    <CartaoSaude aria-label="Meus exames">
      <SectionTitle as="h2">Meus exames</SectionTitle>
      <Explicacao>
        Guarde aqui e use em várias consultas, sem enviar de novo. Cada profissional só vê o que você escolher para a consulta dele,
        até 30 dias depois dela.
      </Explicacao>
      {falhou && <Aviso role="alert">Não conseguimos carregar seus exames. Atualize a página.</Aviso>}
      <ListaDeExames exames={exames}>
        {(exame, nome) => <Exame exame={exame} nome={nome} onApagar={handleApagar} onParar={handleParar} />}
      </ListaDeExames>
      {adicionando ? (
        <AdicionarExame onGuardar={guardar} onFechar={() => setAdicionando(false)} />
      ) : (
        <Actions>
          <Button type="button" onClick={() => setAdicionando(true)}>Adicionar exame</Button>
        </Actions>
      )}
    </CartaoSaude>
  );
};

export default MeusExames;
