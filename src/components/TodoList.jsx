import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../auth/AuthContext';
import AddTaskDialog from './AddTaskDialog';
import { useToast } from './Toast';

export default function TodoList() {
  const { user } = useAuth();
  const todosRef = useMemo(() => collection(db, 'users', user.uid, 'todos'), [user.uid]);
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [openAdd, setOpenAdd] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const q = query(todosRef, orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      const items = [];
      snap.forEach(d => items.push({ id: d.id, ...d.data() }));
      setTodos(items);
    });
    return () => unsub();
  }, [todosRef]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'n' && (e.ctrlKey || e.metaKey) === false) {
        setOpenAdd(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    await addDoc(todosRef, {
      title,
      notes: '',
      priority: 'None',
      dueDate: null,
      completed: false,
      createdAt: serverTimestamp()
    });
    setNewTitle('');
    showToast('Task added');
  };

  const toggle = async (todo) => {
    await updateDoc(doc(todosRef, todo.id), { completed: !todo.completed });
  };

  const remove = async (todo) => {
    const ok = window.confirm('Delete this task?');
    if (!ok) return;
    await deleteDoc(doc(todosRef, todo.id));
  };

  const rename = async (todo, title) => {
    const next = title.trim();
    if (!next) return;
    await updateDoc(doc(todosRef, todo.id), { title: next });
  };

  const createAdvanced = async ({ title, notes, dueDate, priority }) => {
    await addDoc(todosRef, {
      title,
      notes,
      priority,
      dueDate: dueDate || null,
      completed: false,
      createdAt: serverTimestamp()
    });
    showToast(`Task added: ${title}`);
  };

  const visible = useMemo(() => {
    if (filter === 'active') return todos.filter(t => !t.completed);
    if (filter === 'completed') return todos.filter(t => t.completed);
    return todos;
  }, [todos, filter]);

  const remaining = todos.filter(t => !t.completed).length;

  return (
    <div className="card">
      <div className="add-row">
        <form onSubmit={addTodo} className="add-inline">
          <input
            className="grow"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            placeholder="Quick add a task…"
            aria-label="New task title"
          />
          <button className="btn primary" type="submit">Add</button>
        </form>
        <button className="btn surface" onClick={() => setOpenAdd(true)}>＋ New task</button>
      </div>

      <div className="toolbar">
        <div className="filters" role="tablist" aria-label="Filter tasks">
          <button
            className={`chip ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
            role="tab"
            aria-selected={filter === 'all'}
          >All</button>
          <button
            className={`chip ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
            role="tab"
            aria-selected={filter === 'active'}
          >Active</button>
          <button
            className={`chip ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
            role="tab"
            aria-selected={filter === 'completed'}
          >Completed</button>
        </div>
        <div className="muted small">{remaining} remaining</div>
      </div>

      <ul className="list">
        {visible.map(todo => (
          <TodoRow
            key={todo.id}
            todo={todo}
            onToggle={() => toggle(todo)}
            onRemove={() => remove(todo)}
            onRename={(title) => rename(todo, title)}
          />
        ))}
        {visible.length === 0 ? (
          <li className="muted empty">No tasks here yet.</li>
        ) : null}
      </ul>

      <AddTaskDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onCreate={createAdvanced}
      />
    </div>
  );
}

function TodoRow({ todo, onToggle, onRemove, onRename }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);

  const submitEdit = () => {
    if (title.trim() !== todo.title) onRename(title);
    setEditing(false);
  };

  return (
    <li className="row">
      <label className="checkbox">
        <input type="checkbox" checked={!!todo.completed} onChange={onToggle} />
        <span aria-hidden="true" />
      </label>
      {editing ? (
        <input
          className="edit"
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={submitEdit}
          onKeyDown={e => e.key === 'Enter' ? submitEdit() : null}
          autoFocus
        />
      ) : (
        <button className={`title ${todo.completed ? 'done' : ''}`} onClick={() => setEditing(true)}>
          {todo.title}
        </button>
      )}
      <div className="meta">
        {todo.priority && todo.priority !== 'None' ? (
          <span className={`pill priority ${todo.priority.toLowerCase()}`}>{todo.priority}</span>
        ) : null}
        {todo.dueDate ? (
          <span className="pill due">
            {formatDate(todo.dueDate)}
          </span>
        ) : null}
      </div>
      <button className="icon danger" onClick={onRemove} aria-label="Delete task">×</button>
    </li>
  );
}

function formatDate(d) {
  try {
    const date = d?.toDate ? d.toDate() : (d instanceof Date ? d : null);
    if (!date) return '';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}


