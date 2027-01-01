import { useEffect, useRef } from 'react';

const FOCAVEIS = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

const focaveisEm = (caixa) => [...caixa.querySelectorAll(FOCAVEIS)].filter((item) => item.getClientRects().length);

// Janela para teclado e leitor de tela: o foco entra nela, não escapa, e volta para onde estava ao fechar.
const useDialogo = (aberto, onFechar) => {
  const caixa = useRef(null);
  const fechar = useRef(onFechar);
  useEffect(() => { fechar.current = onFechar; });

  useEffect(() => {
    if (!aberto) return undefined;
    const origem = document.activeElement;
    caixa.current?.focus();

    const aoTeclar = (evento) => {
      if (evento.key === 'Escape') fechar.current?.();
      if (evento.key !== 'Tab' || !caixa.current) return;
      const itens = focaveisEm(caixa.current);
      const noInicio = [itens[0], caixa.current].includes(document.activeElement);
      const noFim = document.activeElement === itens.at(-1);
      const destino = evento.shiftKey ? noInicio && itens.at(-1) : noFim && itens[0];
      if (!destino) return;
      evento.preventDefault();
      destino.focus();
    };

    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      origem?.focus?.();
    };
  }, [aberto]);

  return { ref: caixa, role: 'dialog', 'aria-modal': true, tabIndex: -1 };
};

export default useDialogo;
