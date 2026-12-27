// Client per l'API master del Portale (anagrafica centrale).
// Autenticazione: token di servizio firmato con JWT_SECRET condiviso.
// Fallback: se MASTER_API_URL non è impostata o l'API non risponde, ritorna null.
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.SSO_JWT_SECRET || process.env.JWT_SECRET || 'TriagronomiaSuiteSecret2026!';
const MASTER_API_URL = process.env.MASTER_API_URL || '';

export interface MasterCampo {
  id: number;
  nome: string;
  settore: string;
  localita: string | null;
  lat: number | null;
  lon: number | null;
  superficie_ha: number | null;
  buche: number | null;
  cultivar: string | null;
  zona_climatica: string | null;
  profilo: number | null;
  feltro_1_9: number | null;
  feltro_10_18: number | null;
  feltro_19_27: number | null;
  feltro_28_36: number | null;
  inoculo: string | null;
  composizione: string | null;
  irrigazione: string | null;
  aria: string | null;
  percentuale_poa: number | null;
  anno_insediamento: number | null;
  soglia_attivazione: number | null;
  soglia_semaforo: number | null;
  sistema_costruttivo: string | null;
  tipo_manto: string | null;
  esposizione: string | null;
  calpestio: string | null;
  data_trasemina: string | null;
  portal_club_id: number | null;
  azienda_nome?: string | null;
}

function serviceToken(): string {
  return jwt.sign({ service: 'course' }, JWT_SECRET, { expiresIn: '5m' });
}

export async function getCampoByPortal(portalId: number): Promise<MasterCampo | null> {
  if (!MASTER_API_URL) return null;
  try {
    const res = await fetch(`${MASTER_API_URL.replace(/\/$/, '')}/api/master/campi/by-portal/${portalId}`, {
      headers: { Authorization: `Bearer ${serviceToken()}` },
    });
    if (!res.ok) return null;
    return (await res.json()) as MasterCampo;
  } catch {
    return null;
  }
}

export async function getCampo(masterCampoId: number): Promise<MasterCampo | null> {
  if (!MASTER_API_URL) return null;
  try {
    const res = await fetch(`${MASTER_API_URL.replace(/\/$/, '')}/api/master/campi/${masterCampoId}`, {
      headers: { Authorization: `Bearer ${serviceToken()}` },
    });
    if (!res.ok) return null;
    return (await res.json()) as MasterCampo;
  } catch {
    return null;
  }
}
