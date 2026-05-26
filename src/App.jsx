import { Activity, useEffect, useMemo, useRef, useState } from 'react';
import FocusTimer from './components/FocusTimer';
import SettingsPanel from './components/SettingsPanel';
import Sidebar from './components/Sidebar';
import Statistics from './components/Statistics';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';
import { DEFAULT_SETTINGS, SMART_VIEWS, STORAGE_KEYS } from './constants';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  addSubtask,
  analytics,
  createTask,
  matchesView,
  nextRecurringTask,
  parseBackup,
  seedTasks,
  sortTasks,
  statusForTask,
} from './utils/taskUtils';

export default function App() {
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.tasks, seedTasks);
  const [settings, setSettings] = useLocalStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  const [view, setView] = useState('all');
  const [filters, setFilters] = useState({ search: '', category: 'all', priority: 'all', sortBy: 'manual' });
  const [editingTask, setEditingTask] = useState(null);
  const [composerOpen, setComposerOpen] = useState(true);
  const [draggedId, setDraggedId] = useState(null);
  const [message, setMessage] = useState('');
  const notifiedIds = useRef(new Set());

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.compact = settings.compact ? 'true' : 'false';
  }, [settings.compact, settings.theme]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(''), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    function keyboardShortcuts(event) {
      if (event.target.matches('input, textarea, select')) return;
      if (event.key === '/') {
        event.preventDefault();
        document.getElementById('search-tasks')?.focus();
      }
      if (event.key.toLowerCase() === 'n') {
        setEditingTask(null);
        setComposerOpen(true);
      }
    }
    window.addEventListener('keydown', keyboardShortcuts);
    return () => window.removeEventListener('keydown', keyboardShortcuts);
  }, []);

  // Notifications only run while this browser tab is open; no server account is required.
  useEffect(() => {
    if (!settings.notifications || Notification.permission !== 'granted') return undefined;
    const notifyDueTasks = () => {
      tasks
        .filter((task) => statusForTask(task) === 'today')
        .filter((task) => !notifiedIds.current.has(task.id))
        .forEach((task) => {
          new Notification('Planora reminder', { body: `"${task.title}" is due today.` });
          notifiedIds.current.add(task.id);
        });
    };
    notifyDueTasks();
    const interval = window.setInterval(notifyDueTasks, 60_000);
    return () => window.clearInterval(interval);
  }, [settings.notifications, tasks]);

  // Derived lists belong in a memo instead of saved state: they always match the current tasks and filters.
  const visibleTasks = useMemo(() => {
    const search = filters.search.toLowerCase().trim();
    return sortTasks(
      tasks.filter((task) => {
        const text = `${task.title} ${task.description} ${task.tags.join(' ')}`.toLowerCase();
        const categoryMatches = filters.category === 'all' || task.category === filters.category;
        const priorityMatches = filters.priority === 'all' || task.priority === filters.priority;
        return matchesView(task, view) && categoryMatches && priorityMatches && (!search || text.includes(search));
      }),
      filters.sortBy,
    );
  }, [filters, tasks, view]);

  const summary = useMemo(() => analytics(tasks), [tasks]);
  const counts = useMemo(
    () =>
      Object.fromEntries(
        SMART_VIEWS.map(({ id }) => [id, tasks.filter((task) => matchesView(task, id)).length]),
      ),
    [tasks],
  );

  function saveTask(values) {
    if (editingTask) {
      const changed = createTask(values);
      setTasks((current) =>
        current.map((task) =>
          task.id === editingTask.id
            ? {
                ...changed,
                id: task.id,
                subtasks: task.subtasks,
                completed: task.completed,
                completedAt: task.completedAt,
                starred: task.starred,
                createdAt: task.createdAt,
                order: task.order,
              }
            : task,
        ),
      );
      setEditingTask(null);
      setMessage('Task updated.');
      return;
    }
    setTasks((current) => [createTask(values), ...current]);
    setMessage('Task added.');
  }

  function toggleComplete(id) {
    const selected = tasks.find((task) => task.id === id);
    if (!selected) return;
    const finishing = !selected.completed;
    // A completed recurring task remains in history while a fresh open copy is scheduled.
    const nextTask = finishing ? nextRecurringTask(selected) : null;
    setTasks((current) => {
      const updated = current.map((task) =>
        task.id === id
          ? { ...task, completed: finishing, completedAt: finishing ? new Date().toISOString() : null }
          : task,
      );
      return nextTask ? [nextTask, ...updated] : updated;
    });
    if (nextTask) setMessage(`Completed. Next ${selected.recurrence} task scheduled.`);
  }

  function updateTask(id, change) {
    setTasks((current) => current.map((task) => (task.id === id ? change(task) : task)));
  }

  function reorderTasks(targetId) {
    if (!draggedId || draggedId === targetId || filters.sortBy !== 'manual') return;
    // Only custom ordering changes the saved order; sorted views are intentionally read-only arrangements.
    setTasks((current) => {
      const reordered = [...current].sort((first, second) => first.order - second.order);
      const from = reordered.findIndex((task) => task.id === draggedId);
      const to = reordered.findIndex((task) => task.id === targetId);
      if (from < 0 || to < 0) return current;
      const [moving] = reordered.splice(from, 1);
      reordered.splice(to, 0, moving);
      return reordered.map((task, index) => ({ ...task, order: index }));
    });
    setDraggedId(null);
  }

  async function enableNotifications() {
    if (!('Notification' in window)) {
      setMessage('Notifications are not available in this browser.');
      return;
    }
    const permission = await Notification.requestPermission();
    const enabled = permission === 'granted';
    setSettings((current) => ({ ...current, notifications: enabled }));
    setMessage(enabled ? 'Today reminders enabled.' : 'Notification permission was not granted.');
  }

  function exportTasks() {
    // A Blob lets the browser download a backup without sending private tasks to a server.
    const backup = JSON.stringify({ exportedAt: new Date().toISOString(), tasks, settings }, null, 2);
    const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'planora-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importTasks(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const backup = parseBackup(await file.text());
      setTasks(backup.tasks);
      setSettings(backup.settings);
      setMessage('Backup imported successfully.');
    } catch (error) {
      setMessage(error.message);
    }
    event.target.value = '';
  }

  return (
    <div className="app-shell">
      <header className="hero surface">
        <div>
          <p className="eyebrow">Planora workspace</p>
          <h1>Make today manageable.</h1>
          <p className="hero-copy">
            Tasks, routines, checklists and focused work in one private workspace saved on your device.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setComposerOpen((open) => !open)}>
              {composerOpen ? 'Hide composer' : 'New task'}
            </button>
            <small>
              Press <kbd>N</kbd> to add or <kbd>/</kbd> to search
            </small>
          </div>
        </div>
        <img className="hero-image" src="/images/planora-hero.jpg" alt="" />
      </header>

      <Statistics summary={summary} />

      <main className="workspace">
        <div className="left-column">
          <Sidebar
            view={view}
            filters={filters}
            counts={counts}
            onView={setView}
            onFilter={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
          />
          <FocusTimer key={`${settings.focusMinutes}-${settings.breakMinutes}`} settings={settings} />
          <SettingsPanel
            settings={settings}
            onSetting={(key, value) => setSettings((current) => ({ ...current, [key]: value }))}
            onExport={exportTasks}
            onImport={importTasks}
            onNotifications={enableNotifications}
            onClearCompleted={() => setTasks((current) => current.filter((task) => !task.completed))}
            onLoadExamples={() => setTasks(seedTasks())}
          />
        </div>

        <section className="tasks-column" aria-label="Tasks">
          <Activity mode={composerOpen ? 'visible' : 'hidden'}>
            <TaskForm
              key={editingTask?.id ?? 'new-task'}
              editingTask={editingTask}
              onSave={saveTask}
              onCancel={() => setEditingTask(null)}
            />
          </Activity>
          <div className="task-controls surface">
            <label className="search">
              Search tasks
              <input
                id="search-tasks"
                type="search"
                placeholder="Search title, notes or tags"
                value={filters.search}
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              />
            </label>
            <label>
              Sort
              <select
                value={filters.sortBy}
                onChange={(event) => setFilters((current) => ({ ...current, sortBy: event.target.value }))}
              >
                <option value="manual">My order</option>
                <option value="dueDate">Due date</option>
                <option value="priority">Priority</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
          <div className="task-list">
            {visibleTasks.length === 0 && (
              <div className="empty surface">
                <h2>No matching tasks</h2>
                <p>Try another view or add a task to start planning.</p>
              </div>
            )}
            {visibleTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={toggleComplete}
                onStar={(id) => updateTask(id, (current) => ({ ...current, starred: !current.starred }))}
                onEdit={(selected) => {
                  setEditingTask(selected);
                  setComposerOpen(true);
                }}
                onDelete={(id) => setTasks((current) => current.filter((item) => item.id !== id))}
                onAddSubtask={(id, title) => updateTask(id, (current) => addSubtask(current, title))}
                onToggleSubtask={(id, subtaskId) =>
                  updateTask(id, (current) => ({
                    ...current,
                    subtasks: current.subtasks.map((item) =>
                      item.id === subtaskId ? { ...item, completed: !item.completed } : item,
                    ),
                  }))
                }
                onDragStart={setDraggedId}
                onDrop={reorderTasks}
              />
            ))}
          </div>
        </section>
      </main>
      {message && <div className="toast" role="status">{message}</div>}
    </div>
  );
}
