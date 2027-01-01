import { Detalhes, Passos } from './style';

const ComoOferecer = () => (
  <>
    <Passos aria-label="Como oferecer uma vaga">
      <li><strong>Veja quem sugerimos.</strong> Ao lado de cada nome está o motivo.</li>
      <li><strong>Clique em “Oferecer este horário”.</strong> Os pacientes marcados recebem um aviso.</li>
      <li><strong>Pronto.</strong> Quem aceitar primeiro fica com o horário, e sua agenda muda sozinha.</li>
    </Passos>
    <Detalhes>
      <summary>De onde vêm as vagas e o que acontece com quem falta</summary>
      <ul>
        <li>Uma vaga surge quando o paciente libera a consulta, muda para outro horário ou não confirma presença até 15 horas antes.</li>
        <li>Quem confirma presença e falta duas vezes fica 60 dias sem marcar consultas.</li>
        <li>O sistema não percebe a falta sozinho: marque “Ausência” na tela Histórico.</li>
      </ul>
    </Detalhes>
  </>
);

export default ComoOferecer;
