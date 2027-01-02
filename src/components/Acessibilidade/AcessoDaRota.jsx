import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components';

const TITULOS = {
  '/': 'Início',
  '/entrar': 'Entrar',
  '/registrar': 'Criar conta',
  '/conta': 'Minha conta',
  '/agendar': 'Agendar consulta',
  '/admindashboard': 'Painel do profissional',
  '/profissionais': 'Profissionais',
  '/minhas-consultas': 'Minhas consultas',
  '/confirmar-presenca': 'Confirmar presença',
  '/verificar-profissionais': 'Verificar profissionais',
  '/formulario': 'Formulário pré-consulta',
  '/esquecisenha': 'Redefinir senha',
  '/resetpassword': 'Nova senha',
};

const Pular = styled.button`
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 11000;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: #1B4D3E;
  color: white;
  font: 600 14px 'Figtree', sans-serif;

  &:not(:focus) { transform: translateY(-200%); }
`;

const irParaConteudo = () => {
  const conteudo = document.querySelector('main');
  if (!conteudo) return;
  conteudo.tabIndex = -1;
  conteudo.focus({ preventScroll: true });
};

// A troca de página acontece sem recarregar, então o leitor de tela só percebe se o título e o foco mudarem.
const AcessoDaRota = () => {
  const { pathname } = useLocation();
  const anterior = useRef(pathname);

  useEffect(() => {
    const titulo = TITULOS[pathname.toLowerCase().replace(/(.)\/$/, '$1')];
    document.title = titulo ? `${titulo} · Agende Aqui` : 'Agende Aqui';
    if (anterior.current !== pathname) irParaConteudo();
    anterior.current = pathname;
  }, [pathname]);

  return <Pular type="button" onClick={irParaConteudo}>Pular para o conteúdo</Pular>;
};

export default AcessoDaRota;
