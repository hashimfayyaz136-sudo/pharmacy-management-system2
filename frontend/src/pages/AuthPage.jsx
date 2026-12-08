import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const emptyForm = { name: '', email: '', password: '', role: 'customer' };

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password || (mode === 'register' && !form.name)) {
      return setError('Please fill in all the fields');
    }
    if (mode === 'register' && form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login({ email: form.email, password: form.password })
          : await register(form);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-hero">
        <div className="brand brand-large">
          <span className="brand-icon">+</span> PharmaCare
        </div>
        <h1>Pharmacy Management System</h1>
        <p>Search and order medicines, manage stock and expiry dates, and handle customer complaints, all in one place.</p>
        <ul className="hero-list">
          <li>Customers: search, order and complain</li>
          <li>Retailers: add medicines, see orders, handle expiry</li>
        </ul>
      </div>

      <div className="auth-card">
        <div className="tabs">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => switchMode('login')} type="button">
            Login
          </button>
          <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => switchMode('register')} type="button">
            Register
          </button>
        </div>

        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="muted">{mode === 'login' ? 'Login to continue' : 'Choose how you will use the system'}</p>

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <>
              <label>I am a</label>
              <div className="role-picker">
                {['customer', 'retailer'].map((r) => (
                  <button
                    type="button"
                    key={r}
                    className={form.role === r ? 'role-card selected' : 'role-card'}
                    onClick={() => setForm({ ...form, role: r })}
                  >
                    <strong>{r === 'customer' ? 'Customer' : 'Retailer'}</strong>
                    <span>{r === 'customer' ? 'Buy medicines' : 'Sell medicines'}</span>
                  </button>
                ))}
              </div>

              <label htmlFor="name">Full name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Ali Khan" />
            </>
          )}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
          />

          <label htmlFor="password">Password</label>
          <div className="password-box">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
            <button type="button" className="link-btn" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <p className="switch-text">
          {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
          <button type="button" className="link-btn" onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
