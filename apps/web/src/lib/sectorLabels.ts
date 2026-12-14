export type SectorType = 'GOLF' | 'CALCIO' | 'VERDE_PUBBLICO' | 'MULTI_SPORT';

export function getSectorLabels(sector?: string) {
  switch (sector) {
    case 'CALCIO':
      return {
        org: 'Società / Centro Sportivo',
        site: 'Impianto / Sede',
        sites: 'Impianti & Società',
        area: 'Campo da Calcio / Settore',
        areas: 'Campi da Calcio',
        supervisor: 'Responsabile Tecnico',
        operator: 'Operatore Campo',
        operators: 'Operatori',
      };
    case 'VERDE_PUBBLICO':
      return {
        org: 'Azienda Manutenzione Verde',
        site: 'Cliente / Committente',
        sites: 'Clienti & Committenti',
        area: 'Area Verde / Parco',
        areas: 'Aree Verdi',
        supervisor: 'Capo Squadra',
        operator: 'Manutentore',
        operators: 'Manutentori',
      };
    case 'MULTI_SPORT':
      return {
        org: 'Azienda Gestione Impianti',
        site: 'Impianto / Cliente',
        sites: 'Impianti & Clienti',
        area: 'Campo / Area',
        areas: 'Campi & Aree',
        supervisor: 'Responsabile Operativo',
        operator: 'Operatore',
        operators: 'Operatori',
      };
    default:
      return {
        org: 'Golf Club',
        site: 'Percorso / Struttura',
        sites: 'Percorsi & Strutture',
        area: 'Area del Campo',
        areas: 'Aree del Campo',
        supervisor: 'Superintendent',
        operator: 'Greenkeeper',
        operators: 'Greenkeeper',
      };
  }
}
