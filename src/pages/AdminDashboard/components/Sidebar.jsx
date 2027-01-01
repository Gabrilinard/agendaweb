import { Calendar, CalendarDays, CalendarPlus, ClipboardList, Clock, Home, LogOut, MapPin, Unlock, User, UserCircle, X, Zap } from 'lucide-react';
import styled from 'styled-components';
import OuvirPagina from '../../../components/Acessibilidade/OuvirPagina';
import { getEspecialidadeExibicao, getNomeComTitulo } from '../../../utils/titulo';

const SidebarAside = styled.aside`
  width: 260px;
  background: white;
  height: 100vh;
  height: 100dvh;
  position: fixed;
  left: 0;
  top: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #F0EFE9;
  z-index: 1200;

  @media (max-width: 768px) {
    transform: ${({ $open }) => $open ? 'translateX(0)' : 'translateX(-100%)'};
    visibility: ${({ $open }) => $open ? 'visible' : 'hidden'};
    transition: transform 0.28s ease, visibility 0.28s;
  }
`;

const MobileCloseBtn = styled.button`
  display: none;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #555;
  padding: 4px;

  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const navBtn = (activeScreen, key) => ({
  width: 'calc(100% - 16px)', margin: '1px 8px', padding: '10px 12px',
  background: activeScreen === key ? '#E8F5EF' : 'none',
  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center',
  gap: '10px', borderRadius: '8px',
  color: activeScreen === key ? '#1B4D3E' : '#555',
  fontWeight: activeScreen === key ? '600' : '400',
  fontSize: '14px', fontFamily: 'Figtree, sans-serif', textAlign: 'left',
});

const Sidebar = ({ user, av, initials, activeScreen, irPara, navigate, logout, setViewMode, pendentes, urgentes, vagasCount, notificacoesCount, isOpen, onClose, onAbrirStatusModal }) => {
  const aceitandoConsultas = user?.aceitandoConsultas === undefined || Number(user.aceitandoConsultas) !== 0;

  const navItems = [
    { key: 'home',         icon: <Home size={16} />,          label: 'Início' },
    { key: 'agenda',       icon: <Calendar size={16} />,      label: 'Agenda',       badge: notificacoesCount || null, badgeColor: '#2563EB', title: 'Notificações sobre sua agenda — pacientes que aceitaram vagas, reagendamentos confirmados, etc.' },
    { key: 'horarios',     icon: <CalendarDays size={16} />,  label: 'Editar Horários' },
    { key: 'criar',        icon: <CalendarPlus size={16} />,  label: 'Criar Consulta' },
    { key: 'solicitacoes', icon: <ClipboardList size={16} />, label: 'Solicitações', badge: pendentes || null, badgeColor: '#1B4D3E' },
    { key: 'urgencias',    icon: <Zap size={16} />,           label: 'Urgências',    badge: urgentes || null,   badgeColor: '#C2410C', title: 'Pacientes com caso mais grave que preferem ser atendidos por você em vez de ir a uma emergência hospitalar' },
    { key: 'vagas',        icon: <Unlock size={16} />,        label: 'Vagas',        badge: vagasCount || null, badgeColor: '#7C3AED', title: 'Horários liberados por pacientes, prontos para serem notificados a outros' },
    { key: 'historico',    icon: <Clock size={16} />,         label: 'Histórico' },
    { key: 'mapa',         icon: <MapPin size={16} />,        label: 'Editar Mapa' },
    { key: 'informacoes',  icon: <User size={16} />,          label: 'Perfil' },
  ];

  return (
    <SidebarAside $open={isOpen}>
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid #F0EFE9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <MobileCloseBtn onClick={onClose} aria-label="Fechar menu"><X size={18} /></MobileCloseBtn>
          <div style={{ width: '36px', height: '36px', background: '#1B4D3E', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '13px', flexShrink: 0 }}>Aa</div>
          <div>
            <p style={{ fontWeight: '700', fontSize: '13px', color: '#1a1a1a', margin: 0 }}>Agende Aqui</p>
            <p style={{ fontSize: '10px', color: '#666', margin: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Saúde sob demanda</p>
          </div>
        </div>
      </div>

      <div style={{ padding: '14px 16px', borderBottom: '1px solid #F0EFE9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: av.bg, color: av.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px', flexShrink: 0 }}>{initials}</div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: '600', fontSize: '13px', color: '#1a1a1a', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.nome ? getNomeComTitulo(user.genero, `${user.nome} ${user.sobrenome || ''}`) : 'Profissional'}
            </p>
            <p style={{ fontSize: '11px', color: '#666', margin: 0 }}>
              {getEspecialidadeExibicao(user) || 'Especialidade'}
            </p>
          </div>
        </div>
        <button
          onClick={onAbrirStatusModal}
          style={{
            background: aceitandoConsultas ? '#D1FAE5' : '#FEE2E2',
            border: 'none', borderRadius: '6px', padding: '4px 10px', width: 'fit-content',
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: '11px', color: aceitandoConsultas ? '#065F46' : '#991B1B', fontWeight: '600' }}>
            {aceitandoConsultas ? '● Aceitando consultas' : '⏸ Atendimento pausado'}
          </span>
        </button>
      </div>

      <nav aria-label="Painel" style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {navItems.map(item => (
          <button key={item.key} aria-current={activeScreen === item.key ? 'page' : undefined} onClick={() => irPara(item.key)} style={navBtn(activeScreen, item.key)} title={item.title}>
            <span style={{ width: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge ? (
              <span style={{ background: item.badgeColor, color: 'white', borderRadius: '10px', padding: '2px 7px', fontSize: '11px', fontWeight: '700' }}>{item.badge}</span>
            ) : null}
          </button>
        ))}
      </nav>

      <div style={{ padding: '12px 8px', borderTop: '1px solid #F0EFE9', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <OuvirPagina style={{ margin: '0 8px 6px' }} />
        <button onClick={() => { setViewMode?.('paciente'); navigate('/'); }} style={{ ...navBtn(activeScreen, '_'), color: '#555' }}>
          <span style={{ width: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><UserCircle size={16} /></span>
          <span>Modo paciente</span>
        </button>
        <button onClick={() => { logout(); navigate('/Entrar'); }} style={{ ...navBtn(activeScreen, '_'), color: '#B91C1C' }}>
          <span style={{ width: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LogOut size={16} /></span>
          <span>Sair</span>
        </button>
      </div>
    </SidebarAside>
  );
};

export default Sidebar;
