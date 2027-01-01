import { createContext, useContext, useEffect, useState } from 'react';
import client from '../api/client';
import { apagarRascunhos } from '../utils/rascunho';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [viewMode, setViewModeState] = useState(null);

  const setViewMode = (mode) => {
    setViewModeState(mode);
    localStorage.setItem('viewMode', mode);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 > Date.now()) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          const storedViewMode = localStorage.getItem('viewMode');
          setViewModeState(storedViewMode || parsedUser.tipoUsuario || 'paciente');

          if (parsedUser.tipoProfissional === undefined) {
            client.get(`/user/${parsedUser.id}`)
              .then(({ data }) => {
                const merged = { ...parsedUser, ...data };
                setUser(merged);
                localStorage.setItem('user', JSON.stringify(merged));
              })
              .catch(() => {});
          }
        } else {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          localStorage.removeItem('viewMode');
        }
      } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('viewMode');
      }
    }
  }, []);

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
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('viewMode');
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

