import React, { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, CalendarClock, Check, Pencil, Plus, UserRoundCheck, UsersRound } from 'lucide-react';
import {
  STATUS_LABEL,
  createLead,
  deleteLead,
  formatMGA,
  listLeads,
  updateLead,
  createProjectFromLead,
  type LeadInput,
  type LeadStatus,
  type RayaLead,
} from './rayaApi';

const EMPTY: LeadInput = {
  name: '', company: '', email: '', phone: '', source: 'Site web',
  offer: '', project: '', status: 'nouveau', value_mga: 0,
  next_action: '', next_action_at: null, notes: '',
};

const STAGES: LeadStatus[] = ['nouveau', 'contacté', 'devis_envoye', 'negociation', 'gagné', 'perdu'];

const RayaPage: React.FC = () => {
  const [leads, setLeads] = useState<RayaLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'tous' | LeadStatus>('tous');
  const [editing, setEditing] = useState<RayaLead | null>(null);
  const [form, setForm] = useState<LeadInput>(EMPTY);
  const [formOpen, setFormOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dropStatus, setDropStatus] = useState<LeadStatus | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try { setLeads(await listLeads()); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  };

  useEffect(() => { void refresh(); }, []);

  const leadsByStatus = useMemo(() => {
    const groups = Object.fromEntries(STAGES.map(status => [status, [] as RayaLead[]])) as Record<LeadStatus, RayaLead[]>;
    for (const lead of leads) if (groups[lead.status]) groups[lead.status].push(lead);
    return groups;
  }, [leads]);

  const pipelineValue = leads.filter(lead => !['gagné', 'perdu'].includes(lead.status)).reduce((sum, lead) => sum + Number(lead.value_mga || 0), 0);
  const wonValue = leads.filter(lead => lead.status === 'gagné').reduce((sum, lead) => sum + Number(lead.value_mga || 0), 0);
  const wonCount = leads.filter(lead => lead.status === 'gagné').length;

  const openCreate = () => { setEditing(null); setForm(EMPTY); setFormOpen(true); };
  const openEdit = (lead: RayaLead) => {
    setEditing(lead);
    setFormOpen(true);
    setForm({
      name: lead.name, company: lead.company, email: lead.email, phone: lead.phone,
      source: lead.source, offer: lead.offer, project: lead.project, status: lead.status,
      value_mga: lead.value_mga, next_action: lead.next_action,
      next_action_at: lead.next_action_at, notes: lead.notes,
    });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      if (editing) await updateLead(editing.id, form);
      else await createLead(form);
      setEditing(null);
      setForm(EMPTY);
      setFormOpen(false);
      await refresh();
    } catch (err) { setError((err as Error).message); }
  };

  const remove = async (lead: RayaLead) => {
    if (!window.confirm(`Supprimer la fiche de ${lead.name} ?`)) return;
    try { await deleteLead(lead.id); await refresh(); }
    catch (err) { setError((err as Error).message); }
  };

  const moveLead = async (leadId: number, status: LeadStatus) => {
    const lead = leads.find(item => item.id === leadId);
    if (!lead || lead.status === status) return;

    const previous = leads;
    setLeads(current => current.map(item => item.id === leadId ? { ...item, status } : item));
    setError(null);

    try {
      await updateLead(leadId, {
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        source: lead.source,
        offer: lead.offer,
        project: lead.project,
        status,
        value_mga: lead.value_mga,
        next_action: lead.next_action,
        next_action_at: lead.next_action_at,
        notes: lead.notes,
      });
      if (status === 'gagné') await createProjectFromLead({ ...lead, status });
    } catch (err) {
      setLeads(previous);
      setError((err as Error).message);
    }
  };

  const handleDrop = (status: LeadStatus) => (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData('text/raya-lead')) || draggingId;
    setDropStatus(null);
    setDraggingId(null);
    if (id) void moveLead(id, status);
  };

  return (
    <main className="admin-main raya-page">
      <div className="admin-container">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Prospection & clients</p>
            <h1 className="admin-title">Raya CRM</h1>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Nouveau prospect</button>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}

        <div className="raya-stats">
          <article className="raya-stat"><span><UsersRound size={17} /> Prospects</span><strong>{leads.length}</strong></article>
          <article className="raya-stat"><span><BriefcaseBusiness size={17} /> Pipeline</span><strong>{formatMGA(pipelineValue)}</strong></article>
          <article className="raya-stat"><span><UserRoundCheck size={17} /> Clients gagnés</span><strong>{wonCount}</strong></article>
          <article className="raya-stat"><span><Check size={17} /> Valeur gagnée</span><strong>{formatMGA(wonValue)}</strong></article>
        </div>

        <div className="raya-toolbar">
          {(['tous', 'nouveau', 'contacté', 'devis_envoye', 'negociation', 'gagné', 'perdu'] as const).map(status => (
            <button key={status} type="button" className={filter === status ? 'is-active' : ''} onClick={() => setFilter(status)}>
              {status === 'tous' ? 'Tous' : STATUS_LABEL[status]}
            </button>
          ))}
        </div>

        {formOpen ? (
          <form className="raya-form" onSubmit={save}>
            <div className="raya-form-head">
              <strong>{editing ? 'Modifier le prospect' : 'Nouveau prospect'}</strong>
              <button type="button" className="icon-btn" onClick={() => { setFormOpen(false); setEditing(null); setForm(EMPTY); }}>×</button>
            </div>
            <label className="admin-field"><span>Nom / entreprise</span><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
            <label className="admin-field"><span>Société</span><input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></label>
            <label className="admin-field"><span>Email</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
            <label className="admin-field"><span>Téléphone</span><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
            <label className="admin-field"><span>Source</span><input value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="Site web, WhatsApp, recommandation…" /></label>
            <label className="admin-field"><span>Offre choisie</span><input value={form.offer} onChange={e => setForm({ ...form, offer: e.target.value })} placeholder="Site vitrine, SaaS, automatisation…" /></label>
            <label className="admin-field"><span>Projet demandé</span><input value={form.project} onChange={e => setForm({ ...form, project: e.target.value })} /></label>
            <label className="admin-field"><span>Statut</span><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as LeadStatus })}>{Object.entries(STATUS_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label className="admin-field"><span>Valeur estimée (MGA)</span><input type="number" min="0" value={form.value_mga} onChange={e => setForm({ ...form, value_mga: Number(e.target.value) })} /></label>
            <label className="admin-field"><span>Prochaine action</span><input value={form.next_action} onChange={e => setForm({ ...form, next_action: e.target.value })} placeholder="Relancer, envoyer le devis…" /></label>
            <label className="admin-field"><span>Échéance</span><input type="datetime-local" value={form.next_action_at ?? ''} onChange={e => setForm({ ...form, next_action_at: e.target.value || null })} /></label>
            <label className="admin-field raya-form-notes"><span>Notes</span><textarea rows={4} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
            <div className="raya-form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => { setFormOpen(false); setEditing(null); setForm(EMPTY); }}>Annuler</button>
              <button type="submit" className="btn btn-primary">Enregistrer</button>
            </div>
          </form>
        ) : null}

        {loading ? <p className="admin-muted">Chargement des prospects…</p> : (
          <div className="raya-board" aria-label="Pipeline commercial Raya">
            {STAGES.map(status => {
              const columnLeads = leadsByStatus[status].filter(lead => filter === 'tous' || lead.status === filter);
              const columnValue = columnLeads.reduce((sum, lead) => sum + Number(lead.value_mga || 0), 0);
              return (
                <section
                  key={status}
                  className={`raya-column is-${status}${dropStatus === status ? ' is-drag-over' : ''}`}
                  onDragEnter={() => setDropStatus(status)}
                  onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropStatus(null); }}
                  onDragOver={event => event.preventDefault()}
                  onDrop={handleDrop(status)}
                >
                  <header className="raya-column-head">
                    <div><span className="raya-column-dot" /><strong>{STATUS_LABEL[status]}</strong></div>
                    <span>{columnLeads.length}</span>
                  </header>
                  <p className="raya-column-value">{formatMGA(columnValue)}</p>

                  <div className="raya-column-cards">
                    {columnLeads.map(lead => (
                      <article
                        key={lead.id}
                        className={`raya-card-lead${draggingId === lead.id ? ' is-dragging' : ''}`}
                        draggable
                        onDragStart={event => {
                          setDraggingId(lead.id);
                          event.dataTransfer.effectAllowed = 'move';
                          event.dataTransfer.setData('text/raya-lead', String(lead.id));
                        }}
                        onDragEnd={() => { setDraggingId(null); setDropStatus(null); }}
                      >
                        <div className="raya-card-top">
                          <span className="raya-card-source">{lead.source}</span>
                          <button type="button" className="icon-btn" onClick={() => openEdit(lead)} aria-label={`Modifier ${lead.name}`}><Pencil size={14} /></button>
                        </div>
                        <h2>{lead.name}</h2>
                        {lead.company && <p className="raya-card-company">{lead.company}</p>}
                        {lead.project && <p className="raya-card-project"><BriefcaseBusiness size={13} /> {lead.project}</p>}
                        {lead.offer && <span className="raya-offer">{lead.offer}</span>}
                        <div className="raya-card-footer">
                          <strong>{formatMGA(lead.value_mga)}</strong>
                          {lead.next_action && <span><CalendarClock size={12} /> {lead.next_action}</span>}
                        </div>
                        <label className="raya-mobile-stage">
                          <span>Déplacer vers</span>
                          <select value={lead.status} onChange={event => void moveLead(lead.id, event.target.value as LeadStatus)}>
                            {STAGES.map(stage => <option key={stage} value={stage}>{STATUS_LABEL[stage]}</option>)}
                          </select>
                        </label>
                        <button type="button" className="raya-card-delete" onClick={() => void remove(lead)}>Supprimer</button>
                      </article>
                    ))}
                    {columnLeads.length === 0 && <div className="raya-column-empty">Glissez une carte ici</div>}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default RayaPage;
