import React, { useEffect, useMemo, useRef, useState } from 'react';
import Modal from './Modal';

const PRIORITIES = ['None', 'Low', 'Medium', 'High'];

export default function AddTaskDialog({ open, onClose, onCreate, initialTitle = '' }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [priority, setPriority] = useState('None');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const prevOpenRef = useRef(false);
  const dateInputRef = useRef(null);

  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = open;
    if (!open || wasOpen) return;

    setTitle((initialTitle || '').trim());
    setNotes('');
    setDate('');
    setPriority('None');
    setError('');
    setLoading(false);
  }, [open, initialTitle]);

  const canSubmit = useMemo(() => title.trim().length > 0 && !loading, [title, loading]);

  const submit = async (e) => {
    e?.preventDefault?.();
    if (!canSubmit) return;
    try {
      setLoading(true);
      setError('');
      const dueDate = date ? new Date(date) : null;
      await onCreate({
        title: title.trim(),
        notes: notes.trim(),
        dueDate,
        priority
      });
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New Task"
      footer={
        <div className="modal-actions">
          <button className="btn surface" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn primary" onClick={submit} disabled={!canSubmit}>
            {loading ? 'Adding…' : 'Add Task'}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="stack-md">
        <label className="field">
          <span>Title</span>
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="What do you need to get done?"
            required
          />
        </label>
        <label className="field">
          <span>Notes</span>
          <input
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Optional context"
          />
        </label>
        <div className="row2">
          <label className="field">
            <span>Due date</span>
            <div
              className="date-field"
              onMouseDown={(e) => {
                // Make the whole field open the picker (Chrome/Edge support showPicker()).
                // We use onMouseDown so the picker can open before focus changes.
                e.preventDefault();
                const el = dateInputRef.current;
                if (!el) return;
                el.focus();
                el.showPicker?.();
              }}
            >
              <input
                ref={dateInputRef}
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
          </label>
          <label className="field">
            <span>Priority</span>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
        </div>
        {error ? <p className="error">{error}</p> : null}
      </form>
    </Modal>
  );
}


