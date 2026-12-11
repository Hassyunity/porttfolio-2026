import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { createTask, deleteTask, updateTask, type RayaTask } from './rayaApi';

const DAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

interface Props {
  tasks: RayaTask[];
  onChanged: () => void;
}

const toDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const RayaCalendar: React.FC<Props> = ({ tasks, onChanged }) => {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editing, setEditing] = useState<RayaTask | null>(null);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [priority, setPriority] = useState('normale');
  const [status, setStatus] = useState('a_faire');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const days = useMemo(() => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const first = new Date(year, monthIndex, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(year, monthIndex, 1 - mondayOffset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [month]);

  const openCreate = (date: Date) => {
    setEditing(null);
    setSelectedDate(toDateKey(date));
    setTitle('');
    setTime('09:00');
    setPriority('normale');
    setStatus('a_faire');
    setNotes('');
    setError(null);
  };

  const openEdit = (task: RayaTask) => {
    const date = task.due_at ? new Date(task.due_at) : new Date();
    setEditing(task);
    setSelectedDate(toDateKey(date));
    setTitle(task.title);
    setTime(`${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`);
    setPriority(task.priority);
    setStatus(task.status);
    setNotes(task.notes);
    setError(null);
  };

  const closeForm = () => { setSelectedDate(null); setEditing(null); };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedDate) return;
    setError(null);
    const [year, monthIndex, day] = selectedDate.split('-').map(Number);
    const [hour, minute] = time.split(':').map(Number);
    const dueAt = new Date(year, monthIndex - 1, day, hour, minute).toISOString();
    try {
      if (editing) await updateTask(editing.id, { title, due_at: dueAt, priority, status, notes });
      else await createTask({ title, due_at: dueAt, priority, status, notes, assignee: '' });
      closeForm();
      onChanged();
    } catch (err) { setError((err as Error).message); }
  };

  const remove = async () => {
    if (!editing) return;
    if (!window.confirm(`Supprimer « ${editing.title} » ?`)) return;
    try { await deleteTask(editing.id); closeForm(); onChanged(); }
    catch (err) { setError((err as Error).message); }
  };

  const monthLabel = month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  return (
    <div className="raya-calendar-layout">
      <div className="raya-calendar-panel">
        <div className="raya-calendar-toolbar">
          <button type="button" className="icon-btn" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Mois précédent"><ChevronLeft size={16} /></button>
          <strong>{monthLabel}</strong>
          <button type="button" className="icon-btn" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Mois suivant"><ChevronRight size={16} /></button>
          <button type="button" className="btn btn-ghost raya-today" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Aujourd’hui</button>
        </div>

        <div className="raya-calendar-weekdays">{DAY_NAMES.map(day => <span key={day}>{day}</span>)}</div>
        <div className="raya-calendar-grid">
          {days.map(date => {
            const key = toDateKey(date);
            const dayTasks = tasks.filter(task => task.due_at && toDateKey(new Date(task.due_at)) === key);
            const outside = date.getMonth() !== month.getMonth();
            const today = key === toDateKey(new Date());
            return (
              <div key={key} className={`raya-calendar-day${outside ? ' is-outside' : ''}${today ? ' is-today' : ''}`} onDoubleClick={() => openCreate(date)}>
                <button type="button" className="raya-calendar-date" onClick={() => openCreate(date)}>{date.getDate()}</button>
                <button type="button" className="raya-calendar-add" onClick={() => openCreate(date)} aria-label={`Ajouter une tâche le ${key}`}><Plus size={12} /></button>
                <div className="raya-calendar-tasks">
                  {dayTasks.map(task => (
                    <button type="button" key={task.id} className={`raya-calendar-task is-${task.status}`} onClick={() => openEdit(task)} title={task.title}>
                      {task.due_at && <time>{new Date(task.due_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time>}
                      <span>{task.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <aside className="raya-calendar-form">
          <div className="raya-form-head"><strong>{editing ? 'Modifier la tâche' : 'Nouvelle tâche'}</strong><button type="button" className="icon-btn" onClick={closeForm}><X size={15} /></button></div>
          <form onSubmit={save}>
            {error && <p className="admin-error" role="alert">{error}</p>}
            <label className="admin-field"><span>Titre</span><input value={title} onChange={event => setTitle(event.target.value)} required autoFocus /></label>
            <label className="admin-field"><span>Date</span><input type="date" value={selectedDate} onChange={event => setSelectedDate(event.target.value)} required /></label>
            <label className="admin-field"><span>Heure</span><input type="time" value={time} onChange={event => setTime(event.target.value)} /></label>
            <label className="admin-field"><span>Priorité</span><select value={priority} onChange={event => setPriority(event.target.value)}><option value="basse">Basse</option><option value="normale">Normale</option><option value="haute">Haute</option><option value="critique">Critique</option></select></label>
            <label className="admin-field"><span>Statut</span><select value={status} onChange={event => setStatus(event.target.value)}><option value="a_faire">À faire</option><option value="en_cours">En cours</option><option value="fait">Fait</option><option value="bloquee">Bloquée</option></select></label>
            <label className="admin-field"><span>Notes</span><textarea rows={4} value={notes} onChange={event => setNotes(event.target.value)} /></label>
            <div className="raya-calendar-form-actions">
              {editing && <button type="button" className="raya-card-delete" onClick={remove}><Trash2 size={14} /> Supprimer</button>}
              <button type="button" className="btn btn-ghost" onClick={closeForm}>Annuler</button>
              <button type="submit" className="btn btn-primary">Enregistrer</button>
            </div>
          </form>
        </aside>
      )}
    </div>
  );
};

export default RayaCalendar;
