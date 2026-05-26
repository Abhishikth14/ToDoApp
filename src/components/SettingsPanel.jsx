export default function SettingsPanel({
  settings,
  onSetting,
  onExport,
  onImport,
  onClearCompleted,
  onLoadExamples,
  onNotifications,
}) {
  return (
    <section className="settings surface">
      <p className="eyebrow">Preferences & data</p>
      <label className="toggle-row">
        Dark theme
        <input
          type="checkbox"
          checked={settings.theme === 'dark'}
          onChange={(event) => onSetting('theme', event.target.checked ? 'dark' : 'light')}
        />
      </label>
      <label className="toggle-row">
        Compact task cards
        <input
          type="checkbox"
          checked={settings.compact}
          onChange={(event) => onSetting('compact', event.target.checked)}
        />
      </label>
      <div className="setting-fields">
        <label>
          Focus minutes
          <input
            type="number"
            min="1"
            max="90"
            value={settings.focusMinutes}
            onChange={(event) => onSetting('focusMinutes', Number(event.target.value))}
          />
        </label>
        <label>
          Break minutes
          <input
            type="number"
            min="1"
            max="30"
            value={settings.breakMinutes}
            onChange={(event) => onSetting('breakMinutes', Number(event.target.value))}
          />
        </label>
      </div>
      <button className="wide-button" onClick={onNotifications}>
        {settings.notifications ? 'Reminders enabled' : 'Enable due reminders'}
      </button>
      <div className="data-buttons">
        <button onClick={onExport}>Export JSON</button>
        <label className="file-button">
          Import JSON
          <input type="file" accept="application/json" onChange={onImport} />
        </label>
        <button onClick={onLoadExamples}>Load examples</button>
        <button className="danger-text" onClick={onClearCompleted}>
          Clear finished
        </button>
      </div>
    </section>
  );
}
