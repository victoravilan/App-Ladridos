import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <img src="/images/logo2 ladridos.png" alt="Ladridos" />
          <span className="logo-beta-text">Versión Beta</span>
        </Link>

        <nav className="main-nav" aria-label="Principal">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}>
            Inicio
          </NavLink>
          <NavLink to="/caninoteca" className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}>
            Caninoteca
          </NavLink>
          <NavLink to="/patas" className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}>
            Patas
          </NavLink>
          {currentUser && (
            <NavLink to="/perfil" className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}>
              Mi Perfil
            </NavLink>
          )}
          {currentUser && currentUser.email === 'info.victoravilan@gmail.com' && (
            <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}>
              ADM
            </NavLink>
          )}
        </nav>

        <div className="auth-actions">
          {currentUser ? (
            <>
              <span className="user-pill">Hola, {currentUser.name}</span>
              <button type="button" className="auth-link" onClick={handleLogout}>Salir</button>
            </>
          ) : (
            <>
              <button type="button" className="auth-link" onClick={() => navigate('/auth')}>Iniciar sesion</button>
              <button type="button" className="auth-button" onClick={() => navigate('/auth')}>Registrarse</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
