export const STORAGE_KEYS = {
  tasks: 'planora.tasks',
  settings: 'planora.settings',
};

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  compact: false,
  focusMinutes: 25,
  breakMinutes: 5,
  notifications: false,
};

export const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
export const CATEGORIES = ['Personal', 'Work', 'Learning', 'Health', 'Finance'];
export const RECURRENCE = ['none', 'daily', 'weekly', 'monthly'];
export const SMART_VIEWS = [
  { id: 'all', label: 'All tasks' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

