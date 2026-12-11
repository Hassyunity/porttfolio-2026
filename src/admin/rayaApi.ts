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

export interface RayaProject { id: number; lead_id: number | null; name: string; client_name: string; offer: string; description: string; status: string; progress: number; budget_mga: number; start_at: string | null; due_at: string | null; delivered_at: string | null; created_at: string; updated_at: string }
export interface RayaQuote { id: number; lead_id: number | null; project_id: number | null; number: string; title: string; amount_mga: number; status: string; sent_at: string | null; valid_until: string | null; notes: string; created_at: string; updated_at: string }
export interface RayaTask { id: number; project_id: number | null; title: string; status: string; priority: string; due_at: string | null; assignee: string; notes: string }
export interface RayaSubscription { id: number; client_name: string; service: string; domain: string; amount_mga: number; billing_cycle: string; status: string; started_at: string | null; next_payment_at: string | null; notes: string }
export interface RayaInvoice { id: number; quote_id: number | null; project_id: number | null; number: string; client_name: string; amount_mga: number; status: string; issued_at: string; due_at: string | null; paid_at: string | null; notes: string }
export interface RayaExpense { id: number; label: string; category: string; amount_mga: number; expense_date: string; recurring: boolean; notes: string }

async function listRows<T>(table: string): Promise<T[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.code === '42P01' ? `Exécutez supabase/raya.sql pour créer ${table}.` : error.message);
  return (data ?? []) as T[];
}

export const listProjects = () => listRows<RayaProject>('raya_projects');
export const listQuotes = () => listRows<RayaQuote>('raya_quotes');
export const listTasks = () => listRows<RayaTask>('raya_tasks');
export const listSubscriptions = () => listRows<RayaSubscription>('raya_subscriptions');
export const listInvoices = () => listRows<RayaInvoice>('raya_invoices');
export const listExpenses = () => listRows<RayaExpense>('raya_expenses');

export async function createProjectFromLead(lead: RayaLead) {
  if (!supabase) return;
  const { data: existing } = await supabase.from('raya_projects').select('id').eq('lead_id', lead.id).maybeSingle();
  if (existing) return;
  const { error } = await supabase.from('raya_projects').insert({
    lead_id: lead.id,
    name: lead.project || `Projet ${lead.company || lead.name}`,
    client_name: lead.company || lead.name,
    offer: lead.offer,
    description: lead.notes,
    status: 'planifie',
    progress: 0,
    budget_mga: lead.value_mga,
  });
  if (error) throw new Error(error.message);
}

export async function createProjectRow(input: Partial<RayaProject>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_projects').insert(input);
  if (error) throw new Error(error.message);
}
export async function createQuoteRow(input: Partial<RayaQuote>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_quotes').insert(input);
  if (error) throw new Error(error.message);
}
export async function createTaskRow(input: Partial<RayaTask>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_tasks').insert(input);
  if (error) throw new Error(error.message);
}
export async function createSubscriptionRow(input: Partial<RayaSubscription>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_subscriptions').insert(input);
  if (error) throw new Error(error.message);
}
export async function createInvoiceRow(input: Partial<RayaInvoice>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_invoices').insert(input);
  if (error) throw new Error(error.message);
}
export async function createExpenseRow(input: Partial<RayaExpense>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_expenses').insert(input);
  if (error) throw new Error(error.message);
}
export async function createTask(input: Partial<RayaTask>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { data, error } = await supabase.from('raya_tasks').insert(input).select('*').single();
  if (error) throw new Error(error.message);
  return data as RayaTask;
}

export async function updateTask(id: number, input: Partial<RayaTask>) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { data, error } = await supabase.from('raya_tasks').update(input).eq('id', id).select('*').single();
  if (error) throw new Error(error.message);
  return data as RayaTask;
}

export async function deleteTask(id: number) {
  if (!supabase) throw new Error('Supabase indisponible');
  const { error } = await supabase.from('raya_tasks').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
