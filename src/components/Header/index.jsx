import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import pngLogoAgende from '../../assets/pnglogoagende.png';
import { useAuth } from '../../contexts/AuthContext';
import OuvirPagina from '../Acessibilidade/OuvirPagina';
import NotificacoesBell from './NotificacoesBell';
import {
    Avatar,
    BrandArea,
    BrandName,
    BrandTagline,
    BrandText,
    EmergencyBtn,
    EmergencyDot,
    HeaderContent,
    HeaderWrapper,
    LoginBtn,
    LogoCircle,
    LogoImg,
    MobileMenuBtn,
    MobileNav,
    MobileNavLink,
    NavArea,
    NavLink,
    RightArea,
    UserChip,
    UserDetails,
    UserNameText,
    UserRoleText,
} from './style';

const NAV_LINKS = [
    { label: 'Início', path: '/' },
    { label: 'Profissionais', path: '/profissionais' },
    { label: 'Minhas Consultas', path: '/minhas-consultas' },
];
const LINK_DO_ADMINISTRADOR = { label: 'Verificar', path: '/verificar-profissionais' };

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, viewMode } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    const initials = user
        ? `${user.nome?.[0] || ''}${user.sobrenome?.[0] || ''}`.toUpperCase()
        : '';
    const tipoLabel = user?.tipoUsuario === 'profissional' && viewMode !== 'paciente' ? 'Profissional' : 'Paciente';

    const links = user?.administrador ? [...NAV_LINKS, LINK_DO_ADMINISTRADOR] : NAV_LINKS;

    const go = (path) => {
        navigate(path);
        setMobileOpen(false);
    };

    return (
        <HeaderWrapper>
            <HeaderContent>
                <BrandArea type="button" title="Agende Aqui, ir para o início" onClick={() => go('/')}>
                    <LogoCircle>
                        <LogoImg src={pngLogoAgende} alt="" />
                    </LogoCircle>
                    <BrandText>
                        <BrandName>Agende Aqui</BrandName>
                        <BrandTagline>SAÚDE SOB DEMANDA</BrandTagline>
                    </BrandText>
                </BrandArea>

                <NavArea aria-label="Principal">
                    {links.map(link => (
                        <NavLink
                            key={link.path}
                            $active={location.pathname === link.path}
                            aria-current={location.pathname === link.path ? 'page' : undefined}
                            onClick={() => go(link.path)}
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </NavArea>

                <RightArea>
                    <OuvirPagina />
                    {user ? (
                        <>
                            <UserChip type="button" title="Minha conta" onClick={() => go('/Conta')}>
                                <Avatar aria-hidden>{initials || 'U'}</Avatar>
                                <UserDetails>
                                    <UserNameText>{user.nome} {user.sobrenome}</UserNameText>
                                    <UserRoleText>{tipoLabel}</UserRoleText>
                                </UserDetails>
                            </UserChip>
                            {tipoLabel === 'Paciente' && <NotificacoesBell usuarioId={user.id} />}
                        </>
                    ) : (
                        <LoginBtn onClick={() => go('/Entrar')}>Entrar</LoginBtn>
                    )}
                </RightArea>

                <MobileMenuBtn type="button" aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(o => !o)}>
                    {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                </MobileMenuBtn>
            </HeaderContent>

            {mobileOpen && (
                <MobileNav>
                    <OuvirPagina style={{ alignSelf: 'flex-start', margin: '4px 12px' }} />
                    {links.map(link => (
                        <MobileNavLink key={link.path} onClick={() => go(link.path)}>
                            {link.label}
                        </MobileNavLink>
                    ))}
                    {user ? (
                        <>
                            {tipoLabel === 'Paciente' && (
                                <MobileNavLink onClick={() => go('/profissionais')}>Consulta Urgente</MobileNavLink>
                            )}
                            <MobileNavLink onClick={() => go('/Conta')}>Minha Conta</MobileNavLink>
                        </>
                    ) : (
                        <MobileNavLink onClick={() => go('/Entrar')}>Entrar</MobileNavLink>
                    )}
                </MobileNav>
            )}
        </HeaderWrapper>
    );
};

export default Header;
