import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import { Logo } from './ui';

/** Barra superior del portal de pacientes. */
export default function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo to="/dashboard" subtitle="Portal de pacientes" />
        <div className="flex items-center gap-4 sm:gap-6">
          <p className="hidden text-right sm:block">
            <span className="eyebrow block">Cédula</span>
            <span className="font-mono text-sm font-medium">{user.cedula}</span>
          </p>
          <button type="button" onClick={handleLogout} className="btn-secondary px-3 sm:px-4">
            <Icon name="logout" className="h-4 w-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
            <span className="sr-only sm:hidden">Cerrar sesión</span>
          </button>
        </div>
      </div>
    </header>
  );
}
