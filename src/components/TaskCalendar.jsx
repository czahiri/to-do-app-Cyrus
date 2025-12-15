import React, { useMemo, useState } from 'react';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toDateMaybe(value) {
  try {
    if (!value) return null;
    if (value?.toDate) return value.toDate();
    if (value instanceof Date) return value;
    if (typeof value === 'number') return new Date(value);
    return null;
  } catch {
    return null;
  }
}

function dateKeyLocal(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function sameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function compareTasks(a, b) {
  const ad = toDateMaybe(a.dueDate);
  const bd = toDateMaybe(b.dueDate);
  const aDue = ad ? ad.getTime() : Number.POSITIVE_INFINITY;
  const bDue = bd ? bd.getTime() : Number.POSITIVE_INFINITY;
  if (aDue !== bDue) return aDue - bDue;

  const ac = toDateMaybe(a.createdAt);
  const bc = toDateMaybe(b.createdAt);
  const aCreated = ac ? ac.getTime() : 0;
  const bCreated = bc ? bc.getTime() : 0;
  return bCreated - aCreated; // newest first if same due time / missing
}

function formatMonthLabel(d) {
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

function formatDayLabel(d) {
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

export default function TaskCalendar({ todos, onToggle, onRemove }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState(() => dateKeyLocal(new Date()));

  const { byKey, undated, selectedDate } = useMemo(() => {
    const map = new Map();
    const noDate = [];

    for (const t of todos) {
      const d = toDateMaybe(t.dueDate);
      if (!d) {
        noDate.push(t);
        continue;
      }
      const key = dateKeyLocal(d);
      const arr = map.get(key) || [];
      arr.push(t);
      map.set(key, arr);
    }

    for (const [k, arr] of map) arr.sort(compareTasks);
    noDate.sort(compareTasks);

    const selParts = selectedKey.split('-').map(Number);
    const sel = selParts.length === 3 ? new Date(selParts[0], selParts[1] - 1, selParts[2]) : new Date();

    return { byKey: map, undated: noDate, selectedDate: sel };
  }, [todos, selectedKey]);

  const grid = useMemo(() => {
    const first = startOfMonth(month);
    const start = addDays(first, -first.getDay()); // Sunday-start grid
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);

  const selectedTasks = byKey.get(selectedKey) || [];

  return (
    <div className="calendar">
      <div className="calendar-top">
        <div className="calendar-title">{formatMonthLabel(month)}</div>
        <div className="calendar-actions">
          <button className="btn surface" onClick={() => setMonth(startOfMonth(addDays(month, -1)))}>‹</button>
          <button className="btn surface" onClick={() => setMonth(startOfMonth(new Date()))}>Today</button>
          <button className="btn surface" onClick={() => setMonth(startOfMonth(addDays(month, 32)))}>›</button>
        </div>
      </div>

      <div className="calendar-body">
        <div className="calendar-grid" role="grid" aria-label="Task calendar">
          {DOW.map(d => (
            <div key={d} className="calendar-dow" role="columnheader">{d}</div>
          ))}
          {grid.map(d => {
            const key = dateKeyLocal(d);
            const tasks = byKey.get(key) || [];
            const outside = !sameMonth(d, month);
            const isSelected = key === selectedKey;
            const isToday = key === dateKeyLocal(new Date());
            return (
              <button
                key={key}
                type="button"
                className={[
                  'calendar-cell',
                  outside ? 'outside' : '',
                  isSelected ? 'selected' : '',
                  isToday ? 'today' : ''
                ].filter(Boolean).join(' ')}
                role="gridcell"
                onClick={() => setSelectedKey(key)}
                aria-label={`${formatDayLabel(d)} (${tasks.length} tasks)`}
              >
                <div className="calendar-cell-top">
                  <span className="calendar-daynum">{d.getDate()}</span>
                  {tasks.length ? <span className="calendar-count">{tasks.length}</span> : null}
                </div>
                <div className="calendar-preview">
                  {tasks.slice(0, 3).map(t => (
                    <div key={t.id} className={`calendar-preview-item ${t.completed ? 'done' : ''}`}>
                      {t.title}
                    </div>
                  ))}
                  {tasks.length > 3 ? (
                    <div className="calendar-preview-more">+{tasks.length - 3} more</div>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <aside className="calendar-agenda" aria-label="Agenda">
          <div className="calendar-agenda-header">
            <div className="calendar-agenda-title">{formatDayLabel(selectedDate)}</div>
            <div className="muted small">{selectedTasks.length} tasks</div>
          </div>

          <ul className="agenda-list">
            {selectedTasks.map(t => (
              <li key={t.id} className="agenda-row">
                <label className="checkbox">
                  <input type="checkbox" checked={!!t.completed} onChange={() => onToggle?.(t)} />
                  <span aria-hidden="true" />
                </label>
                <div className="agenda-main">
                  <div className={`agenda-title ${t.completed ? 'done' : ''}`}>{t.title}</div>
                  {t.notes ? <div className="muted small agenda-notes">{t.notes}</div> : null}
                </div>
                <button className="icon danger" onClick={() => onRemove?.(t)} aria-label="Delete task">×</button>
              </li>
            ))}
            {selectedTasks.length === 0 ? (
              <li className="muted empty">No tasks due this day.</li>
            ) : null}
          </ul>

          {undated.length ? (
            <>
              <div className="calendar-undated">
                <div className="calendar-undated-title">No due date</div>
                <div className="muted small">{undated.length} tasks</div>
              </div>
              <ul className="agenda-list">
                {undated.slice(0, 8).map(t => (
                  <li key={t.id} className="agenda-row">
                    <label className="checkbox">
                      <input type="checkbox" checked={!!t.completed} onChange={() => onToggle?.(t)} />
                      <span aria-hidden="true" />
                    </label>
                    <div className="agenda-main">
                      <div className={`agenda-title ${t.completed ? 'done' : ''}`}>{t.title}</div>
                    </div>
                    <button className="icon danger" onClick={() => onRemove?.(t)} aria-label="Delete task">×</button>
                  </li>
                ))}
                {undated.length > 8 ? (
                  <li className="muted small" style={{ padding: '6px 4px' }}>
                    +{undated.length - 8} more
                  </li>
                ) : null}
              </ul>
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}


