import { useState } from 'react';
import { CATEGORIES, PRIORITIES, RECURRENCE } from '../constants';
import { getBlankTask, toFormTask } from '../utils/taskUtils';

export default function TaskForm({ editingTask, onSave, onCancel }) {
  const [form, setForm] = useState(() => (editingTask ? toFormTask(editingTask) : getBlankTask()));

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
    if (!editingTask) setForm(getBlankTask());
  }

  return (
    <form className="task-form surface" onSubmit={submit}>
      <div className="section-title">
        <div>
          <p className="eyebrow">{editingTask ? 'Editing task' : 'New task'}</p>
          <h2>{editingTask ? 'Update your plan' : 'Capture something important'}</h2>
        </div>
        {editingTask && (
          <button type="button" className="ghost-button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      <label className="wide">
        Task title
        <input
          autoFocus={Boolean(editingTask)}
          name="title"
          placeholder="What needs to be done?"
          value={form.title}
          onChange={updateField}
          required
        />
      </label>
      <label className="wide">
        Notes
        <textarea
          name="description"
          placeholder="Context, links or your definition of done"
          rows="2"
          value={form.description}
          onChange={updateField}
        />
      </label>
      <label>
        Category
        <select name="category" value={form.category} onChange={updateField}>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={updateField}>
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
      </label>
      <label>
        Due date
        <input type="date" name="dueDate" value={form.dueDate} onChange={updateField} />
      </label>
      <label>
        Estimate (minutes)
        <input
          type="number"
          min="0"
          step="5"
          name="estimatedMinutes"
          value={form.estimatedMinutes}
          onChange={updateField}
        />
      </label>
      <label>
        Repeats
        <select name="recurrence" value={form.recurrence} onChange={updateField}>
          {RECURRENCE.map((recurrence) => (
            <option key={recurrence}>{recurrence}</option>
          ))}
        </select>
      </label>
      <label>
        Tags
        <input name="tags" placeholder="home, deep work" value={form.tags} onChange={updateField} />
      </label>
      <button className="primary-button wide" type="submit">
        {editingTask ? 'Save changes' : 'Add task'}
      </button>
    </form>
  );
}
