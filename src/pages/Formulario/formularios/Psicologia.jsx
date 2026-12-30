import { createFormulario, createReserva } from '../api';
import { Brain, FileText, Heart, MessageCircle, Paperclip, Pill, Send, Shield, Users } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotification } from '../../../contexts/NotificationContext';
import useEscolherAnexo from '../../../hooks/useEscolherAnexo';
import { ANEXO_ACEITO } from '../../../utils/anexo';
import {
  Actions,
  AttachmentBox,
  AttachmentHint,
  Button,
  Field,
  Grid,
  Input,
  Label,
  SectionBlock,
  SectionTitle,
  Select,
  TextArea,
} from '../style';

const REQUIRED_FIELDS = [
  { key: 'motivoBusca', label: 'o motivo da busca por atendimento' },
  { key: 'tempoSintomas', label: 'há quanto tempo está vivenciando isso' },
  { key: 'intensidade', label: 'o impacto disso no seu dia a dia' },
  { key: 'diagnosticoPrevio', label: 'se possui diagnóstico psicológico ou psiquiátrico' },
  { key: 'jaFezTerapia', label: 'se já fez terapia antes' },
  { key: 'usaMedicamentoPsiq', label: 'se usa medicamento psiquiátrico atualmente' },
  { key: 'acompanhamentoPsiquiatra', label: 'se está em acompanhamento com psiquiatra' },
  { key: 'nivelAnsiedade', label: 'o nível de ansiedade' },
  { key: 'nivelDepressao', label: 'o nível de tristeza ou depressão' },
  { key: 'qualidadeSono', label: 'a qualidade do sono' },
  { key: 'nivelEstresse', label: 'o nível de estresse' },
  { key: 'autoestima', label: 'como está sua autoestima' },
  { key: 'pensamentosNegativoRecorrente', label: 'se tem pensamentos negativos recorrentes' },
  { key: 'situacaoTrabalho', label: 'a situação profissional' },
  { key: 'relacionamentoFamiliar', label: 'como está seu relacionamento familiar' },
  { key: 'relacionamentoSocial', label: 'se tem rede de apoio social' },
  { key: 'relacaoAmorosa', label: 'se está em relacionamento amoroso' },
  { key: 'eventoTraumatico', label: 'se passou por evento traumático ou muito estressante' },
  { key: 'objetivos', label: 'o que espera alcançar com o acompanhamento' },
  { key: 'expectativasTerapia', label: 'sua expectativa sobre a terapia' },
  { key: 'observacoes', label: 'as observações' },
];

const Psicologia = ({ nomeProfissional, profissionalId, reservaIds, pendingReservas }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { success, error: showError } = useNotification();

  const reservaIdsNormalizados = useMemo(() => {
    if (Array.isArray(reservaIds)) return reservaIds.filter(Boolean);
    if (typeof reservaIds === 'number') return [reservaIds];
    return [];
  }, [reservaIds]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    motivoBusca: '',
    tempoSintomas: '',
    intensidade: '',

    diagnosticoPrevio: '',
    diagnosticoQual: '',
    jaFezTerapia: '',
    tempoTerapiaAnterior: '',
    motivoEncerramento: '',

    usaMedicamentoPsiq: '',
    medicamentoPsiqDetalhe: '',
    acompanhamentoPsiquiatra: '',

    nivelAnsiedade: '',
    nivelDepressao: '',
    qualidadeSono: '',
    nivelEstresse: '',
    autoestima: '',
    pensamentosNegativoRecorrente: '',

    situacaoTrabalho: '',
    relacionamentoFamiliar: '',
    relacionamentoSocial: '',
    relacaoAmorosa: '',

    eventoTraumatico: '',
    eventoTraumaticoDetalhe: '',

    objetivos: '',
    expectativasTerapia: '',

    observacoes: '',
  });

  const [examesArquivo, setExamesArquivo] = useState(null);
  const escolherExame = useEscolherAnexo(setExamesArquivo);
  const fileInputRef = useRef();

  const updateField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleFileClick = () => fileInputRef.current?.click();

  const handleFileDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) escolherExame(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      showError('Você precisa estar logado.');
      navigate('/Entrar');
      return;
    }

    for (const campo of REQUIRED_FIELDS) {
      if (!String(form[campo.key]).trim()) {
        showError(`Informe ${campo.label}.`);
        return;
      }
    }

    if (form.diagnosticoPrevio === 'sim' && !form.diagnosticoQual.trim()) {
      showError('Informe qual diagnóstico foi identificado.');
      return;
    }

    if (form.jaFezTerapia === 'sim' && !form.tempoTerapiaAnterior.trim()) {
      showError('Informe por quanto tempo fez terapia anteriormente.');
      return;
    }

    if (form.jaFezTerapia === 'sim' && !form.motivoEncerramento.trim()) {
      showError('Informe por que encerrou o atendimento anterior.');
      return;
    }

    if (form.usaMedicamentoPsiq === 'sim' && !form.medicamentoPsiqDetalhe.trim()) {
      showError('Informe quais medicamentos psiquiátricos utiliza.');
      return;
    }

    if (form.eventoTraumatico === 'sim' && !form.eventoTraumaticoDetalhe.trim()) {
      showError('Descreva brevemente o evento traumático.');
      return;
    }

    setIsSubmitting(true);
    try {
      let idsParaUsar = [...reservaIdsNormalizados];

      if (!idsParaUsar.length && pendingReservas?.length) {
        const criadas = await Promise.all(
          pendingReservas.map((r) =>
            createReserva({
              nome: user.nome, sobrenome: user.sobrenome,
              email: user.email, telefone: user.telefone || '',
              dia: r.dia, horario: r.horario, horarioFinal: r.horarioFinal,
              qntd_pessoa: 1, usuario_id: user.id,
              nomeProfissional: nomeProfissional || null,
              profissional_id: profissionalId || null,
              modalidade: r.modalidade, valor: r.valor,
            })
          )
        );
        idsParaUsar = criadas.map((r) => r.data?.id).filter(Boolean);
      }

      if (!idsParaUsar.length) {
        showError('Não foi possível identificar a reserva vinculada a este formulário.');
        return;
      }

      const payload = {
        profissional: nomeProfissional || null,
        tipoProfissional: 'psicologo',
        tipoAtendimento: 'psicologia',
        reservaIds: idsParaUsar,
        paciente: {
          id: user.id, nome: user.nome, sobrenome: user.sobrenome,
          email: user.email, telefone: user.telefone,
        },
        motivoBusca: {
          motivoPrincipal: form.motivoBusca,
          tempoSintomas: form.tempoSintomas,
          intensidade: form.intensidade,
        },
        historicoPsicologico: {
          diagnosticoPrevio: form.diagnosticoPrevio,
          diagnosticoQual: form.diagnosticoQual,
          jaFezTerapia: form.jaFezTerapia,
          tempoTerapiaAnterior: form.tempoTerapiaAnterior,
          motivoEncerramento: form.motivoEncerramento,
        },
        medicamentos: {
          usaMedicamentoPsiq: form.usaMedicamentoPsiq,
          medicamentoPsiqDetalhe: form.medicamentoPsiqDetalhe,
          acompanhamentoPsiquiatra: form.acompanhamentoPsiquiatra,
        },
        saudeEmocional: {
          nivelAnsiedade: form.nivelAnsiedade,
          nivelDepressao: form.nivelDepressao,
          qualidadeSono: form.qualidadeSono,
          nivelEstresse: form.nivelEstresse,
          autoestima: form.autoestima,
          pensamentosNegativoRecorrente: form.pensamentosNegativoRecorrente,
        },
        contextoVida: {
          situacaoTrabalho: form.situacaoTrabalho,
          relacionamentoFamiliar: form.relacionamentoFamiliar,
          relacionamentoSocial: form.relacionamentoSocial,
          relacaoAmorosa: form.relacaoAmorosa,
        },
        trauma: {
          eventoTraumatico: form.eventoTraumatico,
          eventoTraumaticoDetalhe: form.eventoTraumaticoDetalhe,
        },
        objetivos: {
          objetivos: form.objetivos,
          expectativasTerapia: form.expectativasTerapia,
        },
        observacoes: form.observacoes,
        createdAt: new Date().toISOString(),
      };

      if (examesArquivo) {
        const formData = new FormData();
        formData.append('reservaIds', JSON.stringify(idsParaUsar));
        formData.append('tipoFormulario', 'psicologia');
        formData.append('tipoAtendimento', 'psicologia');
        formData.append('usuarioId', user.id);
        formData.append('conteudo', JSON.stringify(payload));
        formData.append('exame_anexo', examesArquivo);
        await createFormulario(formData);
      } else {
        await createFormulario({
          reservaIds: idsParaUsar,
          tipoFormulario: 'psicologia',
          tipoAtendimento: 'psicologia',
          usuarioId: user.id,
          conteudo: payload,
        });
      }

      success('Formulário enviado com sucesso!');
      navigate('/minhas-consultas');
    } catch (err) {
      console.error(err);
      showError(err.response?.data?.error || 'Erro ao enviar o formulário. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <SectionBlock>
        <SectionTitle><Brain size={16} /> Motivo da Busca</SectionTitle>
        <Grid>
          <Field style={{ gridColumn: '1 / -1' }}>
            <Label>O que te trouxe a buscar atendimento psicológico?</Label>
            <TextArea
              value={form.motivoBusca}
              onChange={updateField('motivoBusca')}
              placeholder="Descreva com suas palavras o que está sentindo ou vivenciando..."
              required
            />
          </Field>
          <Field>
            <Label>Há quanto tempo está vivenciando isso?</Label>
            <Input
              value={form.tempoSintomas}
              onChange={updateField('tempoSintomas')}
              placeholder="Ex: 2 semanas, 6 meses, alguns anos..."
              required
            />
          </Field>
          <Field>
            <Label>Qual o impacto disso no seu dia a dia?</Label>
            <Select value={form.intensidade} onChange={updateField('intensidade')} required>
              <option value="">Selecione...</option>
              <option value="leve">Leve — consigo funcionar normalmente</option>
              <option value="moderado">Moderado — afeta algumas áreas da minha vida</option>
              <option value="intenso">Intenso — compromete bastante meu dia a dia</option>
              <option value="muito_intenso">Muito intenso — estou em sofrimento significativo</option>
            </Select>
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><Shield size={16} /> Histórico Psicológico</SectionTitle>
        <Grid>
          <Field>
            <Label>Possui algum diagnóstico psicológico ou psiquiátrico?</Label>
            <Select value={form.diagnosticoPrevio} onChange={updateField('diagnosticoPrevio')} required>
              <option value="">Selecione...</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
              <option value="suspeita">Tenho suspeita, mas sem diagnóstico</option>
            </Select>
          </Field>
          <Field>
            <Label>Qual diagnóstico?</Label>
            <Input
              value={form.diagnosticoQual}
              onChange={updateField('diagnosticoQual')}
              placeholder={form.diagnosticoPrevio === 'sim' ? 'Ansiedade, depressão, TDAH, TOC...' : 'Não se aplica'}
              disabled={form.diagnosticoPrevio !== 'sim'}
              required={form.diagnosticoPrevio === 'sim'}
            />
          </Field>
          <Field>
            <Label>Já fez terapia antes?</Label>
            <Select value={form.jaFezTerapia} onChange={updateField('jaFezTerapia')} required>
              <option value="">Selecione...</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </Select>
          </Field>
          <Field>
            <Label>Por quanto tempo?</Label>
            <Input
              value={form.tempoTerapiaAnterior}
              onChange={updateField('tempoTerapiaAnterior')}
              placeholder={form.jaFezTerapia === 'sim' ? 'Ex: 6 meses, 2 anos...' : 'Não se aplica'}
              disabled={form.jaFezTerapia !== 'sim'}
              required={form.jaFezTerapia === 'sim'}
            />
          </Field>
          <Field style={{ gridColumn: '1 / -1' }}>
            <Label>Por que encerrou o atendimento anterior?</Label>
            <Input
              value={form.motivoEncerramento}
              onChange={updateField('motivoEncerramento')}
              placeholder={form.jaFezTerapia === 'sim' ? '' : 'Não se aplica'}
              disabled={form.jaFezTerapia !== 'sim'}
              required={form.jaFezTerapia === 'sim'}
            />
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><Pill size={16} /> Medicamentos Psiquiátricos</SectionTitle>
        <Grid>
          <Field>
            <Label>Usa algum medicamento psiquiátrico atualmente?</Label>
            <Select value={form.usaMedicamentoPsiq} onChange={updateField('usaMedicamentoPsiq')} required>
              <option value="">Selecione...</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </Select>
          </Field>
          <Field>
            <Label>Quais? (se souber as dosagens)</Label>
            <Input
              value={form.medicamentoPsiqDetalhe}
              onChange={updateField('medicamentoPsiqDetalhe')}
              placeholder={form.usaMedicamentoPsiq === 'sim' ? 'Ex: Sertralina 50mg...' : 'Não se aplica'}
              disabled={form.usaMedicamentoPsiq !== 'sim'}
              required={form.usaMedicamentoPsiq === 'sim'}
            />
          </Field>
          <Field>
            <Label>Está em acompanhamento com psiquiatra?</Label>
            <Select value={form.acompanhamentoPsiquiatra} onChange={updateField('acompanhamentoPsiquiatra')} required>
              <option value="">Selecione...</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </Select>
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><Heart size={16} /> Saúde Emocional Atual</SectionTitle>
        <Grid>
          <Field>
            <Label>Nível de ansiedade</Label>
            <Select value={form.nivelAnsiedade} onChange={updateField('nivelAnsiedade')} required>
              <option value="">Selecione...</option>
              <option value="ausente">Ausente</option>
              <option value="leve">Leve</option>
              <option value="moderado">Moderado</option>
              <option value="intenso">Intenso</option>
            </Select>
          </Field>
          <Field>
            <Label>Nível de tristeza / depressão</Label>
            <Select value={form.nivelDepressao} onChange={updateField('nivelDepressao')} required>
              <option value="">Selecione...</option>
              <option value="ausente">Ausente</option>
              <option value="leve">Leve</option>
              <option value="moderado">Moderado</option>
              <option value="intenso">Intenso</option>
            </Select>
          </Field>
          <Field>
            <Label>Qualidade do sono</Label>
            <Select value={form.qualidadeSono} onChange={updateField('qualidadeSono')} required>
              <option value="">Selecione...</option>
              <option value="boa">Boa</option>
              <option value="regular">Regular</option>
              <option value="ruim">Ruim — dificuldade para dormir ou acordar cedo</option>
              <option value="muito_ruim">Muito ruim — insônia ou sono excessivo</option>
            </Select>
          </Field>
          <Field>
            <Label>Nível de estresse</Label>
            <Select value={form.nivelEstresse} onChange={updateField('nivelEstresse')} required>
              <option value="">Selecione...</option>
              <option value="baixo">Baixo</option>
              <option value="medio">Médio</option>
              <option value="alto">Alto</option>
              <option value="muito_alto">Muito alto</option>
            </Select>
          </Field>
          <Field>
            <Label>Como está sua autoestima?</Label>
            <Select value={form.autoestima} onChange={updateField('autoestima')} required>
              <option value="">Selecione...</option>
              <option value="boa">Boa</option>
              <option value="regular">Regular</option>
              <option value="baixa">Baixa</option>
              <option value="muito_baixa">Muito baixa</option>
            </Select>
          </Field>
          <Field>
            <Label>Tem pensamentos negativos recorrentes?</Label>
            <Select value={form.pensamentosNegativoRecorrente} onChange={updateField('pensamentosNegativoRecorrente')} required>
              <option value="">Selecione...</option>
              <option value="nao">Não</option>
              <option value="raramente">Raramente</option>
              <option value="frequentemente">Frequentemente</option>
              <option value="quase_sempre">Quase sempre</option>
            </Select>
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><Users size={16} /> Contexto de Vida</SectionTitle>
        <Grid>
          <Field>
            <Label>Situação profissional</Label>
            <Select value={form.situacaoTrabalho} onChange={updateField('situacaoTrabalho')} required>
              <option value="">Selecione...</option>
              <option value="empregado">Empregado(a)</option>
              <option value="autonomo">Autônomo(a) / Freelancer</option>
              <option value="desempregado">Desempregado(a)</option>
              <option value="estudante">Estudante</option>
              <option value="aposentado">Aposentado(a)</option>
              <option value="licenca">De licença</option>
            </Select>
          </Field>
          <Field>
            <Label>Como está seu relacionamento familiar?</Label>
            <Select value={form.relacionamentoFamiliar} onChange={updateField('relacionamentoFamiliar')} required>
              <option value="">Selecione...</option>
              <option value="muito_bom">Muito bom</option>
              <option value="bom">Bom</option>
              <option value="regular">Regular</option>
              <option value="ruim">Ruim / Conflituoso</option>
              <option value="distante">Distante / Sem contato</option>
            </Select>
          </Field>
          <Field>
            <Label>Tem rede de apoio social (amigos, colegas)?</Label>
            <Select value={form.relacionamentoSocial} onChange={updateField('relacionamentoSocial')} required>
              <option value="">Selecione...</option>
              <option value="sim_forte">Sim, tenho boas amizades</option>
              <option value="sim_limitada">Sim, mas é limitada</option>
              <option value="nao">Não / Sinto-me isolado(a)</option>
            </Select>
          </Field>
          <Field>
            <Label>Está em relacionamento amoroso?</Label>
            <Select value={form.relacaoAmorosa} onChange={updateField('relacaoAmorosa')} required>
              <option value="">Selecione...</option>
              <option value="sim_bem">Sim, está bem</option>
              <option value="sim_dificuldades">Sim, com dificuldades</option>
              <option value="nao">Não</option>
              <option value="prefiro_nao_dizer">Prefiro não informar</option>
            </Select>
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><MessageCircle size={16} /> Eventos e Experiências</SectionTitle>
        <Grid>
          <Field>
            <Label>Passou por algum evento traumático ou muito estressante?</Label>
            <Select value={form.eventoTraumatico} onChange={updateField('eventoTraumatico')} required>
              <option value="">Selecione...</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
              <option value="prefiro_nao_dizer">Prefiro não informar agora</option>
            </Select>
          </Field>
          <Field style={{ gridColumn: '1 / -1' }}>
            <Label>Se quiser compartilhar, descreva brevemente</Label>
            <TextArea
              value={form.eventoTraumaticoDetalhe}
              onChange={updateField('eventoTraumaticoDetalhe')}
              placeholder={form.eventoTraumatico === 'sim' ? 'Apenas o que você se sentir confortável em compartilhar' : 'Não se aplica'}
              disabled={form.eventoTraumatico !== 'sim'}
              required={form.eventoTraumatico === 'sim'}
            />
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><Brain size={16} /> Objetivos com a Terapia</SectionTitle>
        <Grid>
          <Field style={{ gridColumn: '1 / -1' }}>
            <Label>O que você espera alcançar com o acompanhamento psicológico?</Label>
            <TextArea
              value={form.objetivos}
              onChange={updateField('objetivos')}
              placeholder="Ex: Reduzir a ansiedade, melhorar relacionamentos, me conhecer melhor..."
              required
            />
          </Field>
          <Field style={{ gridColumn: '1 / -1' }}>
            <Label>Tem alguma expectativa específica sobre a terapia?</Label>
            <TextArea
              value={form.expectativasTerapia}
              onChange={updateField('expectativasTerapia')}
              required
            />
          </Field>
        </Grid>
      </SectionBlock>

      <SectionBlock>
        <SectionTitle><FileText size={16} /> Observações</SectionTitle>
        <Field>
          <Label>Há algo mais que gostaria que o psicólogo soubesse antes da consulta?</Label>
          <TextArea
            value={form.observacoes}
            onChange={updateField('observacoes')}
            required
          />
        </Field>
        <Field style={{ marginTop: 12 }}>
          <Label>Anexar exame ou laudo recente (opcional)</Label>
          <AttachmentBox
            onClick={handleFileClick}
            onDrop={handleFileDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            <Paperclip size={16} style={{ marginBottom: 4 }} />
            <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a' }}>
              {examesArquivo ? examesArquivo.name : 'Clique para anexar ou arraste um arquivo'}
            </div>
            <AttachmentHint>PNG, JPG ou PDF até 10 MB (opcional)</AttachmentHint>
          </AttachmentBox>
          <input
            ref={fileInputRef}
            type="file"
            accept={ANEXO_ACEITO}
            onChange={(e) => escolherExame(e.target.files[0])}
            style={{ display: 'none' }}
          />
        </Field>
      </SectionBlock>

      <Actions>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            'Enviando...'
          ) : (
            <>
              <Send size={15} />
              Enviar Formulário
            </>
          )}
        </Button>
      </Actions>
    </form>
  );
};

export default Psicologia;
