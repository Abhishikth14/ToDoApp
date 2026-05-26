import { useState } from 'react';
import { statusForTask, taskProgress } from '../utils/taskUtils';

export default function TaskCard({
  task,
  onComplete,
  onDelete,
  onEdit,
  onStar,
  onAddSubtask,
  onToggleSubtask,
  onDragStart,
  onDrop,
}) {
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const progress = taskProgress(task);
  const status = statusForTask(task);

  function submitSubtask(event) {
    event.preventDefault();
    onAddSubtask(task.id, subtaskTitle);
    setSubtaskTitle('');
  }

  return (
    <article
      className={`task-card surface ${task.completed ? 'done' : ''}`}
      draggable
      onDragStart={() => onDragStart(task.id)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={() => onDrop(task.id)}
    >
      <div className="task-top">
        <button
          className={task.completed ? 'check checked' : 'check'}
          aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
          onClick={() => onComplete(task.id)}
        >
          {task.completed ? '✓' : ''}
        </button>
        <div className="task-copy">
          <div className="task-heading">
            <h3>{task.title}</h3>
            <span className={`priority ${task.priority}`}>{task.priority}</span>
          </div>
          {task.description && <p>{task.description}</p>}
        </div>
        <button className={task.starred ? 'star active' : 'star'} onClick={() => onStar(task.id)} aria-label="Pin task">
          ★
        </button>
      </div>
      <div className="metadata">
        <span>{task.category}</span>
        {task.dueDate && <span className={status === 'overdue' ? 'danger' : ''}>Due {task.dueDate}</span>}
        {task.estimatedMinutes > 0 && <span>{task.estimatedMinutes} min</span>}
        {task.recurrence !== 'none' && <span>Repeats {task.recurrence}</span>}
        {task.tags.map((tag) => (
          <span className="tag" key={tag}>
            #{tag}
          </span>
        ))}
      </div>
      {progress && (
        <div className="progress-row">
          <progress value={progress.complete} max={progress.total} />
          <small>
            {progress.complete}/{progress.total} steps
          </small>
        </div>
      )}
      {task.subtasks.length > 0 && (
        <ul className="subtasks">
          {task.subtasks.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => onToggleSubtask(task.id, item.id)}
                />
                <span className={item.completed ? 'struck' : ''}>{item.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <form className="subtask-form" onSubmit={submitSubtask}>
        <input
          aria-label="New checklist step"
          placeholder="Add a checklist step"
          value={subtaskTitle}
          onChange={(event) => setSubtaskTitle(event.target.value)}
        />
        <button type="submit">Add</button>
      </form>
      <div className="task-actions">
        <button onClick={() => onEdit(task)}>Edit</button>
        <button className="danger-text" onClick={() => onDelete(task.id)}>
          Delete
        </button>
        <span className="drag-tip">Drag to reorder</span>
      </div>
    </article>
  );
}

