import { useRef, useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Footer from '../../components/Footer';
import Header from '../../components/Header';
import ModeSelectModal from '../../components/ModeSelectModal';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';


const PageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh; /* Garante que o conteúdo ocupe a tela toda */
  background-color: rgb(227, 228, 222);
`;

const ContentContainer = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  flex-grow: 1;
  padding: 40px 16px 20px;
`;

const FormWrapper = styled.div`
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 380px;
  margin-bottom: 20px;

  @media (max-width: 480px) {
    padding: 24px 20px;
    border-radius: 12px;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
`;

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const Input = styled.input`
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  width: 100%;
`;

const EyeIcon = styled.button`
  border: none;
  background: none;
  padding: 4px;
  display: flex;
  color: #333;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
`;

const Button = styled.button`
  padding: 12px;
  background-color: #1E7E34;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    background-color: #218838;
  }
`;

const RegisterButton = styled.button`
  margin-top: 10px;
  padding: 10px;
  background-color: #5F6368;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  width: 100%;
  &:hover {
    background-color: rgb(82, 83, 84);
  }
`;

const ForgotPasswordButton = styled.button`
  margin-top: 10px;
  padding: 5px;
  background-color: transparent;
  color: blue;
  border: none;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
`;

const Login = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showModeSelect, setShowModeSelect] = useState(false);
  const { login, setViewMode } = useAuth();
  const { error: showError } = useNotification();
  const navigate = useNavigate();

  const senhaRef = useRef(null);

const handleEmailKeyDown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault(); 
    senhaRef.current.focus(); 
  }
};


  const handleLogin = async (e) => {
  e.preventDefault();
  const userData = await login(email, senha);
  if (userData) {
    if (userData.tipoUsuario === 'profissional') {
      setShowModeSelect(true);
    } else {
      navigate('/');
    }
  } else {
    showError('E-mail ou senha incorretos.');
  }
};

  const handleModeSelect = (mode) => {
    setViewMode(mode);
    setShowModeSelect(false);
    navigate(mode === 'profissional' ? '/AdminDashboard' : '/');
  };


  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <PageWrapper>
      <Header /> 
      <ContentContainer>
        <FormWrapper>
          <h2>Entrar</h2>
          <Form onSubmit={handleLogin}>
          <Input aria-label="Email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleEmailKeyDown}
            required
          />
            <InputWrapper>
            <Input aria-label="Senha"
              type={showPassword ? 'text' : 'password'}
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              ref={senhaRef}
              required
            />
              <EyeIcon type="button" aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'} onClick={togglePasswordVisibility}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </EyeIcon>
            </InputWrapper>
            <ForgotPasswordButton type="button" onClick={() => navigate('/EsqueciSenha')}>
              Esqueceu a senha?
            </ForgotPasswordButton>
            <Button type="submit">Entrar</Button>
          </Form>
          <RegisterButton onClick={() => navigate('/Registrar')}>
            Não tem uma conta? Registrar-se
          </RegisterButton>
        </FormWrapper>
      </ContentContainer>
      <Footer />
      <ModeSelectModal show={showModeSelect} onSelect={handleModeSelect} />
    </PageWrapper>
  );
};

export default Login;
