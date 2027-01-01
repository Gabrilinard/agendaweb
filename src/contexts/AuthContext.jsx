import { createContext, useContext, useEffect, useState } from 'react';
import client from '../api/client';
import { apagarRascunhos } from '../utils/rascunho';

const AuthContext = createContext();

const limparSessao = () => ['user', 'token', 'viewMode'].forEach((chave) => localStorage.removeItem(chave));

// Lida antes da primeira tela: se viesse depois, quem abre um link direto cairia no login mesmo estando logado.
const lerSessao = () => {
  const guardado = localStorage.getItem('user');
  const token = localStorage.getItem('token');
  if (!guardado || !token) return null;
  try {
    const { exp } = JSON.parse(atob(token.split('.')[1]));
    if (exp * 1000 > Date.now()) return JSON.parse(guardado);
  } catch { /* sessão corrompida: limpa abaixo */ }
  limparSessao();
  return null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(lerSessao);
  const [cart, setCart] = useState([]);
  const [viewMode, setViewModeState] = useState(() => user && (localStorage.getItem('viewMode') || user.tipoUsuario || 'paciente'));

  const setViewMode = (mode) => {
    setViewModeState(mode);
    localStorage.setItem('viewMode', mode);
  };

  useEffect(() => {
    if (!user || user.tipoProfissional !== undefined) return;
    client.get(`/user/${user.id}`)
      .then(({ data }) => updateUser(data))
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setCart([]);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, senha) => {
    try {
      const { data } = await client.post('/login', { email, senha });
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        setViewMode(data.user.tipoUsuario || 'paciente');
        return data.user;
      }
      return null;
    } catch (error) {
      console.error('Erro no login:', error);
      return null;
    }
  };

  const logout = () => {
    if (user?.email) {
      localStorage.removeItem(`cart_${user.email}`);
      localStorage.removeItem(`totalAmount_${user.email}`);
    }
    apagarRascunhos();
    setUser(null);
    setCart([]);
    setViewModeState(null);
    limparSessao();
  };

  const addItemToCart = (item) => {
    if (!user) return;
    setCart((prevCart) => {
      const updatedCart = [...prevCart, item];
      localStorage.setItem(`cart_${user.email}`, JSON.stringify(updatedCart));
      return updatedCart;
    });
  };

  const removeItemFromCart = (productId) => {
    if (!user || !user.email) {
      console.error('Usuário não encontrado');
      return;
    }
    setCart((prevCart) => {
      const updatedCart = prevCart.filter(item => item.id !== productId);
      localStorage.setItem(`cart_${user.email}`, JSON.stringify(updatedCart));
      return updatedCart;
    });
  };

  const updateUser = (partialUser) => {
    setUser((prevUser) => {
      const updatedUser = { ...prevUser, ...partialUser };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  const setTotalAmount = (amount) => {
    if (user) {
      localStorage.setItem(`totalAmount_${user.email}`, JSON.stringify(amount));
    }
  };

  return (
    <AuthContext.Provider value={{ user, cart, login, logout, updateUser, addItemToCart, removeItemFromCart, setTotalAmount, viewMode, setViewMode }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export { AuthContext };

