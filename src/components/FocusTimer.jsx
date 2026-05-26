import { useEffect, useState } from 'react';

export default function FocusTimer({ settings }) {
  const [mode, setMode] = useState('focus');
  const [seconds, setSeconds] = useState(settings.focusMinutes * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current > 1) return current - 1;
        setRunning(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setRunning(false);
    const length = nextMode === 'focus' ? settings.focusMinutes : settings.breakMinutes;
    setSeconds(length * 60);
  }

  const display = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <section className="focus surface">
      <div className="section-title">
        <div>
          <p className="eyebrow">Focus timer</p>
          <h2>{display}</h2>
        </div>
        <div className="segmented" aria-label="Timer mode">
          <button className={mode === 'focus' ? 'selected' : ''} onClick={() => switchMode('focus')}>
            Focus
          </button>
          <button className={mode === 'break' ? 'selected' : ''} onClick={() => switchMode('break')}>
            Break
          </button>
        </div>
      </div>
      <p>Work in short sessions, then take a deliberate reset.</p>
      <div className="timer-actions">
        <button className="primary-button" onClick={() => setRunning((current) => !current)}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button className="ghost-button" onClick={() => switchMode(mode)}>
          Reset
        </button>
      </div>
    </section>
  );
}
