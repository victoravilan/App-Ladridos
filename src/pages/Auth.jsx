import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirm: '' });
  const [error, setError] = useState('');

  const onChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (mode === 'login') {
        if (!form.email || !form.password) {
          setError('Completa todos los campos.');
          return;
        }
        await auth.login(form.email, form.password);
      } else { // register
        if (!form.name || !form.email || !form.password) {
          setError('Completa todos los campos.');
          return;
        }
        if (form.password.length < 6) {
          setError('La clave debe tener al menos 6 caracteres.');
          return;
        }
        if (form.password !== form.passwordConfirm) {
          setError('Las claves no coinciden.');
          return;
        }
        await auth.register(form.name, form.email, form.password);
      }
      navigate('/perfil');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{mode === 'login' ? 'Iniciar sesion' : 'Crear cuenta'}</h1>
        <p className="auth-subtitle">
          Accede para subir videos y compartir tus historias.
        </p>

        <form onSubmit={onSubmit} className="auth-form">
          {mode === 'register' && (
            <label className="auth-field">
              Nombre
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={onChange}
                placeholder="Tu nombre"
                required
              />
            </label>
          )}
          <label className="auth-field">
            Correo
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="correo@ejemplo.com"
              required
            />
          </label>
          <label className="auth-field">
            Clave
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              placeholder="********"
              required
            />
          </label>
          {mode === 'register' && (
            <label className="auth-field">
              Confirmar clave
              <input
                type="password"
                name="passwordConfirm"
                value={form.passwordConfirm}
                onChange={onChange}
                placeholder="********"
                required
              />
            </label>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit">
            {mode === 'login' ? 'Entrar' : 'Registrarse'}
          </button>
        </form>

        <button
          type="button"
          className="auth-toggle"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
          }}
        >
          {mode === 'login' ? 'Crear una cuenta nueva' : 'Ya tengo cuenta'}
        </button>
      </div>
    </div>
  );
}
