import { useState, useEffect } from 'react';
import { agendarService } from '../services/api';
import { buscarDetalhesPorCoordenadas } from '../../../utils/geocoding';
import { comHorariosOcupados } from '../../../utils/horariosOcupados';

export const useProfissional = (nomeProfissional, profissionalIdSugerido) => {
  const [profissionalInfo, setProfissionalInfo] = useState(null);
  const [profissionalLocation, setProfissionalLocation] = useState(null);
  const [enderecoCompleto, setEnderecoCompleto] = useState('');
  const [reservasProfissional, setReservasProfissional] = useState([]);

  useEffect(() => {
    if (!nomeProfissional && !profissionalIdSugerido) return;

    const fetchProfissional = async () => {
      try {
        let profissionalId = profissionalIdSugerido || null;
        let tipoProfissionalLista = null;

        if (!profissionalId && nomeProfissional) {
          const response = await agendarService.getProfissionais();
          const partes = nomeProfissional.trim().split(' ');
          const nomeProf = partes[0] || '';
          const sobrenomeProf = partes.slice(1).join(' ') || '';

          const profissional = response.data.find(p =>
            p.nomeCompleto === nomeProfissional ||
            (p.nome === nomeProf && p.sobrenome === sobrenomeProf)
          );

          if (profissional?.id) {
            profissionalId = profissional.id;
            tipoProfissionalLista = profissional.tipoProfissional;
          }
        }

        if (!profissionalId) return;

        const profResponse = await agendarService.getProfissionalById(profissionalId);
        const profData = profResponse.data;

        let diasAtendimento = [];
        try {
          diasAtendimento = typeof profData.diasAtendimento === 'string'
            ? JSON.parse(profData.diasAtendimento)
            : profData.diasAtendimento || [];
        } catch (e) {
          diasAtendimento = profData.diasAtendimento ? [profData.diasAtendimento] : [];
        }

        let horariosAtendimento = {};
        try {
          horariosAtendimento = typeof profData.horariosAtendimento === 'string'
            ? JSON.parse(profData.horariosAtendimento)
            : profData.horariosAtendimento || {};
        } catch (e) {
          console.error('Erro ao parsear horariosAtendimento:', e);
        }

        setProfissionalInfo({
          id: profissionalId,
          tipoProfissional: tipoProfissionalLista || profData.tipoProfissional,
          genero: profData.genero,
          especialidades: profData.especialidades,
          nome: profData.nome,
          sobrenome: profData.sobrenome,
          descricao: profData.descricao,
          publicoAtendido: profData.publicoAtendido,
          modalidade: profData.modalidade,
          cidade: profData.cidade,
          ufRegiao: profData.ufRegiao,
          valorConsulta: profData.valorConsulta,
          valorPresencial: profData.valorPresencial,
          valorOnline: profData.valorOnline,
          valorDomiciliar: profData.valorDomiciliar,
          diasAtendimento: diasAtendimento,
          horariosAtendimento: horariosAtendimento,
          agendaFechada: profData.agendaFechada || []
        });

        // Fetch reservations
        try {
          const { data: minhasReservas } = await agendarService.getReservasProfissional(profissionalId);
          setReservasProfissional(comHorariosOcupados(minhasReservas, profData.horariosOcupados));
        } catch (err) {
          console.error('Erro ao buscar reservas do profissional:', err);
          setReservasProfissional(comHorariosOcupados([], profData.horariosOcupados));
        }

        // Handle Location
        if (profData.latitude && profData.longitude) {
          const lat = parseFloat(profData.latitude);
          const lng = parseFloat(profData.longitude);

          setProfissionalLocation({
            lat: lat,
            lng: lng,
            cidade: profData.cidade,
            ufRegiao: profData.ufRegiao
          });

          try {
            const data = await buscarDetalhesPorCoordenadas(lat, lng);
            if (data && data.address) {
              const endereco = [];
              if (data.address.road) endereco.push(data.address.road);
              if (data.address.house_number) endereco.push(data.address.house_number);
              if (data.address.neighbourhood) endereco.push(data.address.neighbourhood);
              if (data.address.city || data.address.town || data.address.village) {
                endereco.push(data.address.city || data.address.town || data.address.village);
              }
              if (data.address.state) endereco.push(data.address.state);
              if (data.address.postcode) endereco.push(`CEP: ${data.address.postcode}`);

              setEnderecoCompleto(endereco.length > 0 ? endereco.join(', ') : data.display_name || '');
            } else {
              setEnderecoCompleto('');
            }
          } catch (error) {
            console.error('Erro ao buscar endereço:', error);
            setEnderecoCompleto('');
          }
        }
      } catch (error) {
        console.error('Erro ao buscar informações do profissional:', error);
      }
    };

    fetchProfissional();
  }, [nomeProfissional, profissionalIdSugerido]);

  return {
    profissionalInfo,
    profissionalLocation,
    enderecoCompleto,
    reservasProfissional
  };
};
