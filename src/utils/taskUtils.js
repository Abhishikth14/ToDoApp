import { CATEGORIES, DEFAULT_SETTINGS, PRIORITIES, RECURRENCE } from '../constants';

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

export function localDateString(date = new Date()) {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return adjusted.toISOString().slice(0, 10);
}

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

export function createTask(values) {
  // This is the single shape stored in localStorage, so new fields should be added here first.
  return {
    id: makeId(),
    title: values.title.trim(),
    description: values.description.trim(),
    category: values.category,
    priority: values.priority,
    dueDate: values.dueDate,
    estimatedMinutes: Number(values.estimatedMinutes) || 0,
    recurrence: values.recurrence,
    tags: values.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    subtasks: [],
    completed: false,
    completedAt: null,
    starred: false,
    createdAt: new Date().toISOString(),
    order: Date.now(),
  };
}

export function getBlankTask() {
  return {
    title: '',
    description: '',
    category: CATEGORIES[0],
    priority: PRIORITIES[1],
    dueDate: '',
    estimatedMinutes: 30,
    recurrence: RECURRENCE[0],
    tags: '',
  };
}

export function toFormTask(task) {
  return { ...task, tags: task.tags.join(', ') };
}

export function addSubtask(task, title) {
  if (!title.trim()) return task;
  return {
    ...task,
    subtasks: [...task.subtasks, { id: makeId(), title: title.trim(), completed: false }],
  };
}

export function nextRecurringTask(task) {
  if (task.recurrence === 'none' || !task.dueDate) return null;
  const nextDueDate = new Date(`${task.dueDate}T12:00:00`);
  if (task.recurrence === 'daily') nextDueDate.setDate(nextDueDate.getDate() + 1);
  if (task.recurrence === 'weekly') nextDueDate.setDate(nextDueDate.getDate() + 7);
  if (task.recurrence === 'monthly') nextDueDate.setMonth(nextDueDate.getMonth() + 1);

  // Return a new task instead of reopening the finished one, preserving completion history.
  return {
    ...task,
    id: makeId(),
    dueDate: localDateString(nextDueDate),
    completed: false,
    completedAt: null,
    subtasks: task.subtasks.map((item) => ({ ...item, completed: false })),
    createdAt: new Date().toISOString(),
    order: Date.now(),
  };
}

export function statusForTask(task) {
  if (task.completed) return 'completed';
  if (!task.dueDate) return 'unscheduled';
  if (task.dueDate < localDateString()) return 'overdue';
  if (task.dueDate === localDateString()) return 'today';
  return 'upcoming';
}

export function matchesView(task, view) {
  if (view === 'all') return true;
  return statusForTask(task) === view;
}

export function sortTasks(tasks, sortBy) {
  const priorities = { urgent: 4, high: 3, medium: 2, low: 1 };
  return [...tasks].sort((first, second) => {
    if (first.starred !== second.starred) return first.starred ? -1 : 1;
    if (sortBy === 'priority') return priorities[second.priority] - priorities[first.priority];
    if (sortBy === 'name') return first.title.localeCompare(second.title);
    if (sortBy === 'dueDate') return (first.dueDate || '9999').localeCompare(second.dueDate || '9999');
    return first.order - second.order;
  });
}

export function taskProgress(task) {
  if (!task.subtasks.length) return null;
  const complete = task.subtasks.filter((item) => item.completed).length;
  return { complete, total: task.subtasks.length, percent: Math.round((complete / task.subtasks.length) * 100) };
}

export function analytics(tasks) {
  const done = tasks.filter((task) => task.completed).length;
  const dueToday = tasks.filter((task) => statusForTask(task) === 'today').length;
  const overdue = tasks.filter((task) => statusForTask(task) === 'overdue').length;
  const scheduledMinutes = tasks
    .filter((task) => !task.completed)
    .reduce((minutes, task) => minutes + task.estimatedMinutes, 0);
  return {
    done,
    dueToday,
    overdue,
    scheduledMinutes,
    completion: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  };
}

export function seedTasks() {
  const examples = [
    {
      title: 'Plan the weekly sprint',
      description: 'Choose three meaningful outcomes and block time for deep work.',
      category: 'Work',
      priority: 'high',
      dueDate: localDateString(),
      estimatedMinutes: 45,
      recurrence: 'weekly',
      tags: 'planning, weekly',
    },
    {
      title: 'Explore keyboard shortcuts',
      description: 'Press / to search and N to quickly create a new task.',
      category: 'Learning',
      priority: 'medium',
      dueDate: futureDate(1),
      estimatedMinutes: 15,
      recurrence: 'none',
      tags: 'welcome',
    },
  ].map(createTask);

  examples[0] = addSubtask(addSubtask(examples[0], 'Review backlog'), 'Select priorities');
  return examples;
}

export function parseBackup(contents) {
  const backup = JSON.parse(contents);
  if (!Array.isArray(backup.tasks)) throw new Error('This file does not contain a tasks list.');
  return {
    tasks: backup.tasks,
    settings: { ...DEFAULT_SETTINGS, ...backup.settings },
  };
}
