import { supabase } from '../lib/supabaseClient';

export type LeadStatus = 'nouveau' | 'contacté' | 'devis_envoye' | 'negociation' | 'gagné' | 'perdu';

export interface RayaLead {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: string;
  offer: string;
  project: string;
  status: LeadStatus;
  value_mga: number;
  next_action: string;
  next_action_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type LeadInput = Omit<RayaLead, 'id' | 'created_at' | 'updated_at'>;

export const STATUS_LABEL: Record<LeadStatus, string> = {
  nouveau: 'Nouveau',
  contacté: 'Contacté',
  devis_envoye: 'Devis envoyé',
  negociation: 'Négociation',
  gagné: 'Gagné',
  perdu: 'Perdu',
};

const FALLBACK: RayaLead[] = [];

function client() {
  if (!supabase) throw new Error('Supabase n’est pas configuré.');
  return supabase;
}

export async function listLeads(): Promise<RayaLead[]> {
  if (!supabase) return FALLBACK;
  const { data, error } = await client()
    .from('raya_leads')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.code === '42P01'
    ? 'Exécutez supabase/raya.sql dans Supabase pour créer la table des prospects.'
    : error.message);
  return (data ?? []) as RayaLead[];
}

export async function createLead(input: LeadInput): Promise<RayaLead> {
  const { data, error } = await client().from('raya_leads').insert(input).select('*').single();
  if (error) throw new Error(error.message);
  return data as RayaLead;
}

export async function updateLead(id: number, input: LeadInput): Promise<RayaLead> {
  const { data, error } = await client().from('raya_leads').update(input).eq('id', id).select('*').single();
  if (error) throw new Error(error.message);
  return data as RayaLead;
}

export async function deleteLead(id: number): Promise<void> {
  const { error } = await client().from('raya_leads').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export function formatMGA(value: number) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value || 0) + ' Ar';
}
