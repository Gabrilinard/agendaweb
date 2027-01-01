import { FolderOpen } from 'lucide-react';
import { useState } from 'react';
import EscolherExames from '../../../components/Exames/EscolherExames';
import NovoExame from '../../../components/Exames/NovoExame';
import useExames from '../../../hooks/useExames';
import { Aviso, BotaoDeTexto, Explicacao, SectionBlock, SectionTitle } from '../style';
import AnexoExame from './AnexoExame';

const ExamesDaConsulta = ({ anexo, onAnexar, rotuloDoAnexo, escolhidos, onEscolher }) => {
  const { exames, guardar } = useExames();
  const [guardando, setGuardando] = useState(false);

  const trocarAnexo = (arquivo) => {
    onAnexar(arquivo);
    if (!arquivo) setGuardando(false);
  };

  const guardarNaPasta = async (dados) => {
    const { id } = await guardar(dados);
    onEscolher([...escolhidos, id]);
    trocarAnexo(null);
  };

  return (
    <>
      {exames.length > 0 && (
        <SectionBlock>
          <SectionTitle><FolderOpen size={16} /> Seus exames guardados</SectionTitle>
          <Explicacao>Marque o que este profissional pode ver. Ele não vê os outros.</Explicacao>
          <EscolherExames exames={exames} escolhidos={escolhidos} onMudar={onEscolher} />
        </SectionBlock>
      )}
      <AnexoExame arquivo={anexo} onEscolher={trocarAnexo} rotulo={rotuloDoAnexo} />
      {anexo && !guardando && (
        <Aviso>
          Vai precisar deste exame em outra consulta?
          <BotaoDeTexto type="button" onClick={() => setGuardando(true)}>Guardar na minha pasta</BotaoDeTexto>
        </Aviso>
      )}
      {anexo && guardando && <NovoExame arquivo={anexo} onGuardar={guardarNaPasta} onCancelar={() => setGuardando(false)} />}
    </>
  );
};

export default ExamesDaConsulta;
