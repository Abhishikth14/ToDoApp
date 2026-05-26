export default function Statistics({ summary }) {
  const cards = [
    { label: 'Completion', value: `${summary.completion}%`, detail: `${summary.done} finished` },
    { label: 'Due today', value: summary.dueToday, detail: 'Keep momentum' },
    { label: 'Overdue', value: summary.overdue, detail: 'Needs review' },
    { label: 'Workload', value: `${summary.scheduledMinutes}m`, detail: 'Open estimates' },
  ];

  return (
    <section className="stats" aria-label="Task statistics">
      {cards.map((card) => (
        <article className="stat-card surface" key={card.label}>
          <p>{card.label}</p>
          <strong>{card.value}</strong>
          <small>{card.detail}</small>
        </article>
      ))}
    </section>
  );
}
