import { Aviso, BotaoSecundario, Rodape } from './style';

const BloquearPeriodo = () => (
  <Rodape>
    <Aviso>Em breve você poderá fechar a agenda em férias e congressos. Por enquanto, desligue o dia em "Configurar horários".</Aviso>
    <BotaoSecundario type="button" disabled>Em breve</BotaoSecundario>
  </Rodape>
);

export default BloquearPeriodo;
