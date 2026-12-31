import { useState } from 'react';
import { erroNaSemana, semanaParaSalvar } from '../../../utils/horariosSemana';
import BloquearPeriodo from '../components/horarios/BloquearPeriodo';
import LinhaDoDia from '../components/horarios/LinhaDoDia';
import { Aba, Abas, Aviso, BotaoPrincipal, BotaoSecundario, Cartao, Pagina, Rodape, Subtitulo, Titulo } from '../components/horarios/style';
import useSemana from '../hooks/useSemana';

const ABAS = [
  { chave: 'semana', rotulo: 'Configurar horários' },
  { chave: 'bloquear', rotulo: 'Bloquear período' },
];

const EditarHorarios = ({ dias, horarios, onSalvar, onVerSolicitacoes, warning }) => {
  const [aba, setAba] = useState('semana');
  const { semana, restaurar, alternarDia, mudarConfig, removerHorario, adicionarHorario, copiarParaOutrosDias } = useSemana(dias, horarios);

  const ligados = semana.filter(({ ativo }) => ativo);
  const consultasPorSemana = ligados.reduce((total, linha) => total + linha.horarios.length, 0);

  const salvar = () => {
    const erro = erroNaSemana(semana);
    if (erro) { warning(erro); return; }
    onSalvar(semanaParaSalvar(semana));
  };

  return (
    <Pagina>
      <Titulo>Editar horários</Titulo>
      <Subtitulo>Cada dia tem o seu horário. Ligue os dias em que você atende e ajuste início, fim, duração e almoço.</Subtitulo>

      <Cartao>
        <Abas>
          {ABAS.map(({ chave, rotulo }) => (
            <Aba key={chave} type="button" $ativa={aba === chave} onClick={() => setAba(chave)}>{rotulo}</Aba>
          ))}
        </Abas>

        {aba === 'bloquear' ? <BloquearPeriodo onVerSolicitacoes={onVerSolicitacoes} /> : (
          <>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {semana.map((linha) => (
                <LinhaDoDia
                  key={linha.dia}
                  linha={linha}
                  onAlternar={() => alternarDia(linha.dia)}
                  onConfigurar={(campos) => mudarConfig(linha.dia, campos)}
                  onRemover={(hora) => removerHorario(linha.dia, hora)}
                  onAdicionar={(hora) => adicionarHorario(linha.dia, hora)}
                  onCopiar={() => copiarParaOutrosDias(linha.dia)}
                />
              ))}
            </ul>
            <Rodape>
              <Aviso>{ligados.length} dia{ligados.length === 1 ? '' : 's'} por semana · até {consultasPorSemana} consultas</Aviso>
              <div style={{ display: 'flex', gap: '10px' }}>
                <BotaoSecundario type="button" onClick={restaurar}>Desfazer mudanças</BotaoSecundario>
                <BotaoPrincipal type="button" onClick={salvar}>✓ Salvar horários</BotaoPrincipal>
              </div>
            </Rodape>
          </>
        )}
      </Cartao>
    </Pagina>
  );
};

export default EditarHorarios;
