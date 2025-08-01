import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';


function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/todos');
      setTodos(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    try {
      const res = await axios.post('http://localhost:5000/api/todos', { text: newTodo });
      setTodos([res.data, ...todos]);
      setNewTodo('');
    } catch (err) {
      console.error(err);
    }
  };

  // Todo als erledigt markieren (toggle)
  const toggleCompleted = async (id, completed) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/todos/${id}`, { completed: !completed });
      setTodos(todos.map(todo => (todo._id === id ? res.data : todo)));
    } catch (err) {
      console.error(err);
    }
  };

  // Todo Text bearbeiten starten
  const startEdit = (id, text) => {
    setEditId(id);
    setEditText(text);
  };

  // Todo Text speichern
  const saveEdit = async (id) => {
    if (!editText.trim()) return;
    try {
      const res = await axios.patch(`http://localhost:5000/api/todos/${id}`, { text: editText });
      setTodos(todos.map(todo => (todo._id === id ? res.data : todo)));
      setEditId(null);
      setEditText('');
    } catch (err) {
      console.error(err);
    }
  };

  // Bearbeitung abbrechen
  const cancelEdit = () => {
    setEditId(null);
    setEditText('');
  };

  const deleteTodo = async (id) => {
  try {
    await axios.delete(`http://localhost:5000/api/todos/${id}`);
    setTodos(todos.filter(todo => todo._id !== id));
  } catch (err) {
    console.error(err);
  }
};


return (
  <div className="app-container">
    <h1>ToDo App</h1>

    <div className="todo-input">
      <input
        type="text"
        placeholder="Neues Todo"
        value={newTodo}
        onChange={e => setNewTodo(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && addTodo()}
      />
      <button onClick={addTodo}>Hinzufügen</button>
    </div>

    <ul className="todo-list">
      {todos.map(todo => (
        <li key={todo._id} className="todo-item">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => toggleCompleted(todo._id, todo.completed)}
          />

          {editId === todo._id ? (
            <>
              <input
                type="text"
                value={editText}
                onChange={e => setEditText(e.target.value)}
                className="todo-edit-input"
                onKeyDown={e => {
                  if (e.key === 'Enter') saveEdit(todo._id);
                  if (e.key === 'Escape') cancelEdit();
                }}
              />
              <button onClick={() => saveEdit(todo._id)} className="save-btn">Speichern</button>
              <button onClick={cancelEdit} className="cancel-btn">Abbrechen</button>
            </>
          ) : (
            <>
              <span
                className={`todo-text ${todo.completed ? 'completed' : ''}`}
                onDoubleClick={() => startEdit(todo._id, todo.text)}
              >
                {todo.text}
              </span>
              <button onClick={() => deleteTodo(todo._id)} className="delete-btn">Löschen</button>
            </>
          )}
        </li>
      ))}
    </ul>
  </div>
);

}

export default App;
