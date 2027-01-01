import { Mic, Square } from 'lucide-react';
import styled from 'styled-components';
import { useNotification } from '../../contexts/NotificationContext';
import useDitado, { ESTADO } from '../../hooks/useDitado';

const Linha = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-top: 6px;
  color: #555;
  font-family: 'Figtree', sans-serif;
  font-size: 12px;
`;

const Botao = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border: 1.5px solid ${({ $ouvindo }) => ($ouvindo ? '#B91C1C' : '#1B4D3E')};
  border-radius: 8px;
  background: ${({ $ouvindo }) => ($ouvindo ? '#B91C1C' : 'white')};
  color: ${({ $ouvindo }) => ($ouvindo ? 'white' : '#1B4D3E')};
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:disabled { cursor: wait; }
`;

const ROTULOS = {
  [ESTADO.PARADO]: 'Falar em vez de digitar',
  [ESTADO.BAIXANDO]: 'Preparando...',
  [ESTADO.OUVINDO]: 'Parar de falar',
};
const AVISOS = {
  [ESTADO.PARADO]: 'Sua voz vira texto neste aparelho. O áudio não é enviado nem guardado.',
  [ESTADO.BAIXANDO]: 'Na primeira vez, o navegador baixa o português. Pode levar um minuto.',
  [ESTADO.OUVINDO]: 'Pode falar. Confira o texto antes de enviar.',
};

const Ditar = ({ campo, valor, onMudar }) => {
  const { error: showError } = useNotification();
  const { disponivel, estado, alternar } = useDitado({
    aoOuvir: (texto) => onMudar([valor?.trim(), texto].filter(Boolean).join(' ')),
    aoFalhar: showError,
  });
  if (!disponivel) return null;
  const ouvindo = estado === ESTADO.OUVINDO;
  const Icone = ouvindo ? Square : Mic;
  return (
    <Linha data-nao-ler>
      <Botao type="button" $ouvindo={ouvindo} disabled={estado === ESTADO.BAIXANDO} aria-label={`${ROTULOS[estado]}: ${campo}`} onClick={alternar}>
        <Icone size={14} aria-hidden /> {ROTULOS[estado]}
      </Botao>
      <span aria-live="polite">{AVISOS[estado]}</span>
    </Linha>
  );
};

export default Ditar;
