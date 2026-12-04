import React, { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarClock, CreditCard, FileText, LayoutDashboard, PiggyBank, RefreshCw, UsersRound } from 'lucide-react';
import RayaPage from './RayaPage';
import {
  formatMGA,
  listExpenses,
  listInvoices,
  listProjects,
  listQuotes,
  listSubscriptions,
  listTasks,
  type RayaExpense,
  type RayaInvoice,
  type RayaProject,
  type RayaQuote,
  type RayaSubscription,
  type RayaTask,
} from './rayaApi';

type RayaView = 'tableau' | 'crm' | 'projets' | 'devis' | 'planning' | 'abonnements' | 'finances';

const RayaWorkspace: React.FC = () => {
  const [view, setView] = useState<RayaView>('tableau');
  const [projects, setProjects] = useState<RayaProject[]>([]);
  const [quotes, setQuotes] = useState<RayaQuote[]>([]);
  const [tasks, setTasks] = useState<RayaTask[]>([]);
  const [subscriptions, setSubscriptions] = useState<RayaSubscription[]>([]);
  const [invoices, setInvoices] = useState<RayaInvoice[]>([]);
  const [expenses, setExpenses] = useState<RayaExpense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextProjects, nextQuotes, nextTasks, nextSubscriptions, nextInvoices, nextExpenses] = await Promise.all([
        listProjects(), listQuotes(), listTasks(), listSubscriptions(), listInvoices(), listExpenses(),
      ]);
      setProjects(nextProjects);
      setQuotes(nextQuotes);
      setTasks(nextTasks);
      setSubscriptions(nextSubscriptions);
      setInvoices(nextInvoices);
      setExpenses(nextExpenses);
    } catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  };

  useEffect(() => { void refresh(); }, []);

  const paid = invoices.filter(item => item.status === 'payee').reduce((sum, item) => sum + Number(item.amount_mga || 0), 0);
  const pending = invoices.filter(item => !['payee', 'annulee', 'brouillon'].includes(item.status)).reduce((sum, item) => sum + Number(item.amount_mga || 0), 0);
  const spent = expenses.reduce((sum, item) => sum + Number(item.amount_mga || 0), 0);
  const recurring = subscriptions.filter(item => item.status === 'actif').reduce((sum, item) => sum + Number(item.amount_mga || 0), 0);

  return (
    <main className="raya-workspace">
      <nav className="raya-tabs" aria-label="Modules Raya">
        {[
          ['tableau', LayoutDashboard, 'Tableau'],
          ['crm', UsersRound, 'Prospects'],
          ['projets', BriefcaseBusiness, 'Projets'],
          ['devis', FileText, 'Devis'],
          ['planning', CalendarClock, 'Planning'],
          ['abonnements', RefreshCw, 'Abonnements'],
          ['finances', PiggyBank, 'Finances'],
        ].map(([key, Icon, label]) => (
          <button key={String(key)} type="button" className={view === key ? 'is-active' : ''} onClick={() => setView(key as RayaView)}>
            {React.createElement(Icon as React.ElementType, { size: 15 })}<span>{String(label)}</span>
          </button>
        ))}
      </nav>

      {error && <p className="admin-error raya-workspace-error" role="alert">{error}</p>}

      {view === 'crm' ? <RayaPage /> : (
        <div className="admin-main">
          <div className="admin-container raya-workspace-container">
            {loading ? <p className="admin-muted">Chargement des données Raya…</p> : (
              <>
                {view === 'tableau' && (
                  <>
                    <div className="admin-head"><div><p className="eyebrow">Vue opérationnelle</p><h1 className="admin-title">Centre d’activité</h1></div></div>
                    <div className="raya-dashboard-stats">
                      <article><span><BriefcaseBusiness size={16} /> Projets actifs</span><strong>{projects.filter(item => ['planifie', 'en_cours', 'recette'].includes(item.status)).length}</strong></article>
                      <article><span><FileText size={16} /> Devis envoyés</span><strong>{quotes.filter(item => item.status === 'envoye').length}</strong></article>
                      <article><span><CalendarClock size={16} /> Tâches à venir</span><strong>{tasks.filter(item => item.status !== 'fait').length}</strong></article>
                      <article><span><PiggyBank size={16} /> À encaisser</span><strong>{formatMGA(pending)}</strong></article>
                    </div>
                    <div className="raya-overview-grid">
                      <section><header><strong>Projets récents</strong><span>{projects.length}</span></header>{projects.slice(0, 5).map(item => <div className="raya-overview-row" key={item.id}><b>{item.name}</b><span>{item.progress}%</span></div>)}</section>
                      <section><header><strong>Prochaines échéances</strong><span>{tasks.filter(item => item.due_at).length}</span></header>{tasks.filter(item => item.due_at && item.status !== 'fait').slice(0, 5).map(item => <div className="raya-overview-row" key={item.id}><b>{item.title}</b><span>{new Date(item.due_at!).toLocaleDateString('fr-FR')}</span></div>)}</section>
                    </div>
                  </>
                )}

                {view === 'projets' && (
                  <><div className="admin-head"><div><p className="eyebrow">Livraison</p><h1 className="admin-title">Projets clients</h1></div></div><div className="raya-simple-grid">{projects.map(item => <article key={item.id}><span>{item.status.replace('_', ' ')}</span><h2>{item.name}</h2><p>{item.client_name}</p><div className="raya-progress"><i style={{ width: `${item.progress}%` }} /></div><b>{item.progress}% · {formatMGA(item.budget_mga)}</b></article>)}</div></>
                )}

                {view === 'devis' && (
                  <><div className="admin-head"><div><p className="eyebrow">Commercial</p><h1 className="admin-title">Devis</h1></div></div><div className="raya-simple-grid">{quotes.map(item => <article key={item.id}><span>{item.status}</span><h2>{item.title}</h2><p>{item.number}</p><b>{formatMGA(item.amount_mga)}</b></article>)}</div></>
                )}

                {view === 'planning' && (
                  <><div className="admin-head"><div><p className="eyebrow">Exécution</p><h1 className="admin-title">Planning</h1></div></div><div className="raya-task-list">{tasks.map(item => <article key={item.id}><span className={`raya-priority is-${item.priority}`}>{item.priority}</span><h2>{item.title}</h2><p>{item.status.replace('_', ' ')}</p>{item.due_at && <time>{new Date(item.due_at).toLocaleString('fr-FR')}</time>}</article>)}</div></>
                )}

                {view === 'abonnements' && (
                  <><div className="admin-head"><div><p className="eyebrow">Récurrent</p><h1 className="admin-title">Abonnements</h1></div></div><div className="raya-simple-grid">{subscriptions.map(item => <article key={item.id}><span>{item.status}</span><h2>{item.client_name}</h2><p>{item.service} · {item.domain}</p><b>{formatMGA(item.amount_mga)} / {item.billing_cycle}</b></article>)}</div></>
                )}

                {view === 'finances' && (
                  <><div className="admin-head"><div><p className="eyebrow">Pilotage financier</p><h1 className="admin-title">Finances</h1></div></div><div className="raya-dashboard-stats"><article><span><CreditCard size={16} /> Revenus encaissés</span><strong>{formatMGA(paid)}</strong></article><article><span><FileText size={16} /> À encaisser</span><strong>{formatMGA(pending)}</strong></article><article><span><RefreshCw size={16} /> Récurrent mensuel</span><strong>{formatMGA(recurring)}</strong></article><article><span><PiggyBank size={16} /> Dépenses</span><strong>{formatMGA(spent)}</strong></article></div></>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default RayaWorkspace;
