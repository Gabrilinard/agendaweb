import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaChevronDown, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Footer from '../../components/Footer';
import Header from '../../components/Header';
import { AREAS_ATUACAO_PSI, DIAS_SEMANA, ESPECIALIDADES_MEDICAS } from './utils/constantes';
import { OPCOES_GENERO } from '../../utils/titulo';
import HorariosSetup from './components/HorariosSetup';
import LocationPicker from './components/LocationPicker';
import useRegistro from './hooks/useRegistro';
import {
  Button, Container, Content, EyeIcon, FieldError,
  Form, Input, InputWrapper, LoginButton, MapWrapper,
  PasswordHint, RadioGroup, RadioInput, RadioLabel, Select,
} from './style';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const Registro = () => {
  const navigate = useNavigate();
  const r = useRegistro();
  const [especialidadesAberto, setEspecialidadesAberto] = useState(false);
  const [areasAberto, setAreasAberto] = useState(false);

  return (
    <Container>
      <Header />
      <Content>
        <Form onSubmit={r.handleRegister}>
          <h2>Registrar-se</h2>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', textAlign: 'left', fontWeight: 'bold' }}>Tipo de Usuário:</label>
            <RadioGroup>
              <RadioLabel>
                <RadioInput type="radio" name="tipoUsuario" value="paciente" checked={r.tipoUsuario === 'paciente'} onChange={e => r.setTipoUsuario(e.target.value)} />
                Paciente
              </RadioLabel>
              <RadioLabel>
                <RadioInput type="radio" name="tipoUsuario" value="profissional" checked={r.tipoUsuario === 'profissional'} onChange={e => r.setTipoUsuario(e.target.value)} />
                Profissional
              </RadioLabel>
            </RadioGroup>
          </div>

          {r.dadosBloqueados && (
            <p style={{ fontSize: '12px', color: '#666', margin: 0, textAlign: 'left' }}>
              Esses dados já estão cadastrados na sua conta e não podem ser alterados aqui.
            </p>
          )}

          <Input aria-label="Nome" type="text" placeholder="Nome" value={r.nome} onChange={e => r.setNome(e.target.value)} required disabled={r.dadosBloqueados} />
          <Input aria-label="Sobrenome" type="text" placeholder="Sobrenome" value={r.sobrenome} onChange={e => r.setSobrenome(e.target.value)} required disabled={r.dadosBloqueados} />

          <div style={{ width: '100%' }}>
            <Input aria-label="CPF" type="text" placeholder="CPF" value={r.cpf} maxLength={14} required disabled={r.cpfBloqueado}
              onChange={e => { r.handleCPFChange(e); r.clearFieldError('cpf'); }}
              style={r.fieldErrors.cpf ? { borderColor: '#dc3545' } : {}} />
            {r.fieldErrors.cpf && <FieldError>{r.fieldErrors.cpf}</FieldError>}
          </div>

          <Input aria-label="Telefone" type="text" placeholder="Telefone" value={r.telefone} onChange={r.handleTelefoneChange} maxLength="15" required />

          <div style={{ width: '100%' }}>
            <label htmlFor="genero" style={{ display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>Gênero:</label>
            <Select id="genero" value={r.genero} onChange={e => r.setGenero(e.target.value)} disabled={r.generoBloqueado}>
              <option value="">Selecione...</option>
              {OPCOES_GENERO.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </div>

          <div style={{ width: '100%' }}>
            <Input aria-label="Email" type="email" placeholder="Email" value={r.email} required disabled={r.dadosBloqueados}
              onChange={e => { r.setEmail(e.target.value); r.clearFieldError('email'); }}
              style={r.fieldErrors.email ? { borderColor: '#dc3545' } : {}} />
            {r.fieldErrors.email && <FieldError>{r.fieldErrors.email}</FieldError>}
          </div>

          <div style={{ width: '100%' }}>
            <InputWrapper>
              <Input aria-label="Senha" type={r.showPassword ? 'text' : 'password'} placeholder="Senha" value={r.senha} required
                onChange={e => { r.setSenha(e.target.value); r.clearFieldError('senha'); }}
                style={r.fieldErrors.senha ? { borderColor: '#dc3545' } : {}} />
              <EyeIcon type="button" aria-label={r.showPassword ? 'Esconder senha' : 'Mostrar senha'} onClick={r.togglePasswordVisibility}>{r.showPassword ? <FaEyeSlash /> : <FaEye />}</EyeIcon>
            </InputWrapper>
            {r.senha && (() => {
              const forca = r.getSenhaForca(r.senha);
              const msgs = { forte: '✓ Senha forte', media: 'Adicione pelo menos 1 maiúscula e 1 número', fraca: 'Mín. 8 caracteres, 1 maiúscula e 1 número' };
              return <PasswordHint $forca={forca}>{msgs[forca]}</PasswordHint>;
            })()}
            {r.fieldErrors.senha && <FieldError>{r.fieldErrors.senha}</FieldError>}
          </div>

          <InputWrapper>
            <Input aria-label="Confirmar Senha" type={r.showConfirmPassword ? 'text' : 'password'} placeholder="Confirmar Senha" value={r.confirmarSenha} onChange={r.handleConfirmPasswordChange} required />
            <EyeIcon type="button" aria-label={r.showConfirmPassword ? 'Esconder confirmação da senha' : 'Mostrar confirmação da senha'} onClick={r.toggleConfirmPasswordVisibility}>{r.showConfirmPassword ? <FaEyeSlash /> : <FaEye />}</EyeIcon>
          </InputWrapper>
          {!r.passwordsMatch && <p role="alert" style={{ color: '#B91C1C' }}>As senhas não coincidem.</p>}

          {r.tipoUsuario === 'profissional' && (
            <>
              <div>
                <label htmlFor="tipo-de-profissional" style={{ display: 'block', marginBottom: '16px', textAlign: 'left', fontWeight: 'bold' }}>Tipo de Profissional:</label>
                <Select id="tipo-de-profissional" value={r.tipoProfissional} required onChange={e => {
                  r.setTipoProfissional(e.target.value);
                }}>
                  <option value="">Selecione...</option>
                  <option value="medico">Médico</option>
                  <option value="dentista">Dentista</option>
                  <option value="nutricionista">Nutricionista</option>
                  <option value="fisioterapeuta">Fisioterapeuta</option>
                  <option value="fonoaudiologo">Fonoaudiólogo</option>
                  <option value="psicologo">Psicólogo</option>
                </Select>
              </div>

              {r.tipoProfissional === 'medico' && (
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>
                    Especialidades médicas (selecione uma ou mais):
                  </label>
                  <button
                    type="button"
                    onClick={() => setEspecialidadesAberto(o => !o)}
                    style={{
                      width: '100%', padding: '10px 14px', border: '1px solid #ccc', borderRadius: '4px',
                      background: 'white', fontFamily: 'Figtree, sans-serif', fontSize: '14px', color: '#333',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
                    }}
                  >
                    <span>
                      {r.especialidadesMedicas.length > 0
                        ? r.especialidadesMedicas.join(' / ')
                        : 'Selecionar especialidades...'}
                    </span>
                    <FaChevronDown size={12} style={{ transform: especialidadesAberto ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s', flexShrink: 0 }} />
                  </button>
                  {especialidadesAberto && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px', padding: '12px', border: '1px solid #E0DFD9', borderRadius: '4px', background: '#FAFAF8' }}>
                      {ESPECIALIDADES_MEDICAS.map(e => {
                        const ativo = r.especialidadesMedicas.includes(e);
                        return (
                          <button
                            key={e}
                            type="button"
                            onClick={() => r.toggleEspecialidadeMedica(e)}
                            style={{
                              padding: '7px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600',
                              cursor: 'pointer', fontFamily: 'Figtree, sans-serif',
                              border: ativo ? '1.5px solid #1B4D3E' : '1.5px solid #ccc',
                              background: ativo ? '#1B4D3E' : 'white',
                              color: ativo ? 'white' : '#333',
                              transition: 'all 0.12s', whiteSpace: 'nowrap',
                            }}
                          >
                            {e}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {r.tipoProfissional === 'psicologo' && (
                <>
                  <div>
                    <label htmlFor="abordagem-terapeutica" style={{ display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>Abordagem Terapêutica:</label>
                    <Select id="abordagem-terapeutica" value={r.abordagemTerapeutica} onChange={e => r.setAbordagemTerapeutica(e.target.value)} required>
                      <option value="">Selecione sua abordagem...</option>
                      <option value="Cognitivo-Comportamental (TCC)">Cognitivo-Comportamental (TCC)</option>
                      <option value="Psicanálise">Psicanálise</option>
                      <option value="Psicodinâmica">Psicodinâmica</option>
                      <option value="Humanista / Centrada na Pessoa">Humanista / Centrada na Pessoa</option>
                      <option value="Gestalt">Gestalt</option>
                      <option value="Sistêmica">Sistêmica</option>
                      <option value="EMDR">EMDR</option>
                      <option value="Terapia de Aceitação e Compromisso (ACT)">Terapia de Aceitação e Compromisso (ACT)</option>
                      <option value="Terapia Comportamental Dialética (DBT)">Terapia Comportamental Dialética (DBT)</option>
                      <option value="Análise do Comportamento (ABA)">Análise do Comportamento (ABA)</option>
                      <option value="Outras">Outras</option>
                    </Select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>
                      Áreas de atuação (selecione uma ou mais):
                    </label>
                    <button
                      type="button"
                      aria-expanded={areasAberto}
                      onClick={() => setAreasAberto(o => !o)}
                      style={{
                        width: '100%', padding: '10px 14px', border: '1px solid #ccc', borderRadius: '4px',
                        background: 'white', fontFamily: 'Figtree, sans-serif', fontSize: '14px', color: '#333',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
                      }}
                    >
                      <span>
                        {r.areasAtuacaoPsi.length > 0
                          ? r.areasAtuacaoPsi.join(' / ')
                          : 'Selecionar áreas de atuação...'}
                      </span>
                      <FaChevronDown size={12} style={{ transform: areasAberto ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s', flexShrink: 0 }} />
                    </button>
                    {areasAberto && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px', padding: '12px', border: '1px solid #E0DFD9', borderRadius: '4px', background: '#FAFAF8' }}>
                        {AREAS_ATUACAO_PSI.map(a => {
                          const ativo = r.areasAtuacaoPsi.includes(a);
                          return (
                            <button
                              key={a}
                              type="button"
                              aria-pressed={ativo}
                              onClick={() => r.toggleAreaAtuacaoPsi(a)}
                              style={{
                                padding: '7px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600',
                                cursor: 'pointer', fontFamily: 'Figtree, sans-serif',
                                border: ativo ? '1.5px solid #1B4D3E' : '1.5px solid #ccc',
                                background: ativo ? '#1B4D3E' : 'white',
                                color: ativo ? 'white' : '#333',
                                transition: 'all 0.12s', whiteSpace: 'nowrap',
                              }}
                            >
                              {a}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}

              <Input aria-label="Número do conselho" type="text" value={r.numeroConselho} onChange={r.handleNumeroConselhoChange} required
                placeholder={
                  r.tipoProfissional === 'medico'         ? 'CRM/PI 425041' :
                  r.tipoProfissional === 'dentista'       ? 'CRO/SP 12345' :
                  r.tipoProfissional === 'nutricionista'  ? 'CRN-3 12345' :
                  r.tipoProfissional === 'fisioterapeuta' ? 'CREFITO-8/123456-F' :
                  r.tipoProfissional === 'fonoaudiologo'  ? 'CRFa/SP 12345' :
                  r.tipoProfissional === 'psicologo'      ? 'CRP 06/12345' :
                  'Número do Conselho'
                }
                maxLength={
                  r.tipoProfissional === 'fisioterapeuta' ? 18 :
                  r.tipoProfissional === 'medico'         ? 14 :
                  r.tipoProfissional === 'psicologo'      ? 13 :
                  r.tipoProfissional === 'dentista'       ? 13 :
                  r.tipoProfissional === 'fonoaudiologo'  ? 13 :
                  r.tipoProfissional === 'nutricionista'  ? 11 : 20
                }
                style={r.fieldErrors.numeroConselho ? { borderColor: '#dc3545' } : {}}
              />
              {r.fieldErrors.numeroConselho && <FieldError>{r.fieldErrors.numeroConselho}</FieldError>}

              {r.numeroConselho?.trim() && (
                <>
                  <label style={{ fontWeight: 'bold' }}>Local do seu atendimento</label>
                  <MapWrapper>
                    <LocationPicker onLocationSelect={r.handleMapClick} />
                  </MapWrapper>
                </>
              )}

              {r.latitude && r.longitude && (
                <>
                  <Input aria-label="UF/Região (preenchido automaticamente)" type="text" value={r.ufRegiao} placeholder="UF/Região (preenchido automaticamente)" readOnly style={{ backgroundColor: '#f0f0f0' }} />
                  <Input aria-label="Cidade (preenchida automaticamente)" type="text" value={r.cidade} placeholder="Cidade (preenchida automaticamente)" readOnly style={{ backgroundColor: '#f0f0f0' }} />
                  <p style={{ fontSize: '12px', color: '#666', margin: '5px 0' }}>
                    Localização selecionada: {r.latitude.toFixed(6)}, {r.longitude.toFixed(6)}
                  </p>
                </>
              )}

              <label style={{ display: 'block', marginBottom: '2px', textAlign: 'left', fontWeight: 'bold' }}>Descrição:</label>
              <textarea aria-label="Descrição" placeholder="Descreva sua experiência e especialidades..." value={r.descricao} onChange={e => r.setDescricao(e.target.value)} required
                style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px', width: '100%', minHeight: '100px', fontFamily: 'Figtree, sans-serif', resize: 'vertical' }} />

              <label style={{ display: 'block', marginBottom: '2px', textAlign: 'left', fontWeight: 'bold' }}>Público Atendido:</label>
              <RadioGroup style={{ flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                {['Crianças', 'Adolescentes', 'Adultos', 'Idosos', 'Gestantes'].map(v => {
                  const selecionados = r.publicoAtendido ? r.publicoAtendido.split(',').map(s => s.trim()).filter(Boolean) : [];
                  const checked = selecionados.includes(v);
                  const toggle = () => {
                    const next = checked ? selecionados.filter(x => x !== v) : [...selecionados, v];
                    r.setPublicoAtendido(next.join(','));
                  };
                  return (
                    <RadioLabel key={v}>
                      <RadioInput type="checkbox" checked={checked} onChange={toggle} />
                      {v}
                    </RadioLabel>
                  );
                })}
              </RadioGroup>

              <label style={{ display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>Modalidade e valores:</label>
              <div style={{ marginBottom: '15px' }}>
                {[
                  { key: 'presencial', label: 'Presencial', valor: r.valorPresencial, setValor: r.setValorPresencial },
                  { key: 'online', label: 'Online', valor: r.valorOnline, setValor: r.setValorOnline },
                  { key: 'domiciliar', label: 'Domiciliar', valor: r.valorDomiciliar, setValor: r.setValorDomiciliar },
                ].map(({ key, label, valor, setValor }) => {
                  const ativo = r.modalidade.split(',').includes(key);
                  return (
                    <div key={key} style={{ marginBottom: '10px' }}>
                      <RadioLabel>
                        <RadioInput type="checkbox" checked={ativo} onChange={() => r.toggleModalidade(key)} />
                        {label}
                      </RadioLabel>
                      {ativo && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', marginLeft: '22px' }}>
                          <Select aria-label={`Valor da consulta: ${label}`} value={valor === 'A negociar' ? 'A negociar' : 'Definir valor'} style={{ width: 'auto' }}
                            onChange={e => setValor(e.target.value === 'A negociar' ? 'A negociar' : '')}>
                            <option value="Definir valor">Definir valor (R$)</option>
                            <option value="A negociar">A negociar</option>
                          </Select>
                          {valor !== 'A negociar' && (
                            <Input aria-label={`Valor em reais: ${label}`} type="number" placeholder="Ex: 150.00" value={valor} min="0" step="0.01"
                              required={ativo} onChange={e => setValor(e.target.value)} style={{ margin: 0 }} />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <HorariosSetup
                diasSemana={DIAS_SEMANA}
                diasAtendimento={r.diasAtendimento} setDiasAtendimento={r.setDiasAtendimento}
                horariosAtendimento={r.horariosAtendimento} setHorariosAtendimento={r.setHorariosAtendimento}
                handleDiaChange={r.handleDiaChange} handleHorarioChange={r.handleHorarioChange}
                handleAddHorario={r.handleAddHorario} handleRemoveHorario={r.handleRemoveHorario}
                formatarHorarioInput={r.formatarHorarioInput} normalizarHorario24h={r.normalizarHorario24h}
                ordenarHorariosDia={r.ordenarHorariosDia}
              />
            </>
          )}

          <Button type="submit">Criar Conta</Button>
          <LoginButton type="button" onClick={() => navigate('/Entrar')}>Já tem uma conta? Faça o Login</LoginButton>
        </Form>
      </Content>
      <Footer />
    </Container>
  );
};

export default Registro;
