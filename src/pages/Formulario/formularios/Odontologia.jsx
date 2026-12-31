import { Send } from 'lucide-react';
import { useState } from 'react';
import { useNotification } from '../../../contexts/NotificationContext';
import { primeiroErro, respostasPorGrupo } from '../../../utils/perguntas';
import { PERGUNTAS_ODONTOLOGIA } from '../../../utils/perguntas/odontologia';
import AnexoExame from '../components/AnexoExame';
import Pergunta from '../components/Pergunta';
import useEnvioFormulario from '../hooks/useEnvioFormulario';
import useRespostas from '../hooks/useRespostas';
import { Actions, Button, Grid, SectionBlock, SectionTitle } from '../style';

const Odontologia = (consulta) => {
  const { error: showError } = useNotification();
  const { respostas, responder, marcar } = useRespostas();
  const { enviando, enviar } = useEnvioFormulario({ tipoFormulario: 'dentista', ...consulta });
  const [anexo, setAnexo] = useState(null);

  const handleSubmit = (evento) => {
    evento.preventDefault();
    const erro = primeiroErro(PERGUNTAS_ODONTOLOGIA, respostas);
    if (erro) { showError(erro); return; }
    enviar({
      respostas: respostasPorGrupo(PERGUNTAS_ODONTOLOGIA, respostas),
      anexo,
      mensagem: 'Formulário odontológico enviado com sucesso!',
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {PERGUNTAS_ODONTOLOGIA.map(({ titulo, icone: Icone, perguntas }) => (
        <SectionBlock key={titulo}>
          <SectionTitle><Icone size={16} /> {titulo}</SectionTitle>
          <Grid>
            {perguntas.map((pergunta) => (
              <Pergunta key={pergunta.id} pergunta={pergunta} respostas={respostas} onResponder={responder} onMarcar={marcar} />
            ))}
          </Grid>
        </SectionBlock>
      ))}

      <AnexoExame arquivo={anexo} onEscolher={setAnexo} />

      <Actions>
        <Button type="submit" disabled={enviando}>
          {enviando ? 'Enviando...' : <><Send size={15} /> Enviar Formulário</>}
        </Button>
      </Actions>
    </form>
  );
};

export default Odontologia;
