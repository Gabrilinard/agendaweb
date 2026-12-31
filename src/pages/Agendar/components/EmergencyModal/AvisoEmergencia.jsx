import { RISCO_DE_SE_MACHUCAR } from '../../../../utils/sintomasAlerta';
import { Alerta, Etapa, Ligar, Texto, Titulo, Voltar } from './style';

const AvisoEmergencia = ({ sintoma, onCorrigir }) => (
  <Etapa>
    <Alerta role="alert">
      {sintoma === RISCO_DE_SE_MACHUCAR ? (
        <>
          <Titulo>Você não precisa passar por isso sem ajuda</Titulo>
          <Texto>
            Converse com alguém agora. O CVV atende de graça, 24 horas por dia.
            Se houver perigo imediato, ligue para o SAMU.
          </Texto>
          <Ligar href="tel:188" $apoio>Ligar 188 (CVV)</Ligar>
        </>
      ) : (
        <>
          <Titulo>Ligue 192 agora</Titulo>
          <Texto>
            Isso pode ser uma emergência e não deve esperar uma consulta.
            O SAMU atende de graça, 24 horas por dia.
          </Texto>
        </>
      )}
      <Ligar href="tel:192">Ligar 192 (SAMU)</Ligar>
    </Alerta>
    <Voltar type="button" onClick={onCorrigir}>Marquei errado, voltar à lista</Voltar>
  </Etapa>
);

export default AvisoEmergencia;
