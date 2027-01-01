import { ChevronDown, ChevronUp } from 'lucide-react';
import { BotaoContarMais, Explicacao } from '../style';

const CONVITE = 'Nada aqui é obrigatório, mas ajuda o profissional a se preparar.';

const ContarMais = ({ aberto, onAlternar, convite = CONVITE, children }) => {
  const Seta = aberto ? ChevronUp : ChevronDown;
  return (
    <>
      <BotaoContarMais type="button" aria-expanded={aberto} onClick={onAlternar}>
        Contar mais (opcional) <Seta size={16} />
      </BotaoContarMais>
      <Explicacao style={{ textAlign: 'center' }}>{convite}</Explicacao>
      {aberto && children}
    </>
  );
};

export default ContarMais;
