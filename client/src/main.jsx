import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import './style.css';

async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Cannot reach server'), { status: res.status });
  return data;
}

function AuthForm({ signup }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api(`/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(form) });
      if (signup) return navigate('/login');
      localStorage.setItem('token', data.token);
      navigate('/dashboard');
    } catch (err) { setError(err.message); }
  }

  const field = (name, type) => (
    <input type={type} placeholder={name[0].toUpperCase() + name.slice(1)} required
      value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} />
  );

  return (
    <form className="card" onSubmit={submit}>
      <h1>{signup ? 'Sign Up' : 'Log In'}</h1>
      {signup && field('name', 'text')}
      {field('email', 'email')}
      {field('password', 'password')}
      {error && <p className="error">{error}</p>}
      <button>{signup ? 'Create account' : 'Log in'}</button>
      <p>{signup ? <Link to="/login">Already registered? Log in</Link> : <Link to="/signup">New here? Sign up</Link>}</p>
    </form>
  );
}

function Dashboard() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };

  useEffect(() => {
    api('/dashboard').then(async ({ user }) => {
      setUser(user);
      if (user.role === 'admin') setUsers((await api('/admin/users')).users);
    }).catch(err => err.status === 401 ? logout() : setError(err.message));
  }, []);

  return (
    <div className="card">
      <h1>Dashboard</h1>
      {error && <p className="error">{error}</p>}
      {user && <>
        <p><b>Name:</b> {user.name}</p>
        <p><b>Email:</b> {user.email}</p>
        <p><b>Role:</b> {user.role}</p>
        <p><b>Joined:</b> {new Date(user.createdAt).toLocaleDateString()}</p>
      </>}
      {users.length > 0 && <><h2>All users (admin)</h2><ul>{users.map(u => <li key={u._id}>{u.name} ({u.email})</li>)}</ul></>}
      <button onClick={logout}>Log out</button>
    </div>
  );
}

const Private = ({ children }) => localStorage.getItem('token') ? children : <Navigate to="/login" replace />;

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/signup" element={<AuthForm key="signup" signup />} />
      <Route path="/login" element={<AuthForm key="login" />} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </BrowserRouter>
);
