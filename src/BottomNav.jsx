import { Link, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const location = useLocation();
  
  // Función para saber si el link está activo
  const isActive = (path) => location.pathname === path;

  // Clases base para los botones
  const baseClass = "flex flex-col items-center justify-center p-3 rounded-full transition-transform active:scale-90";
  const activeClass = "bg-[#fb9523] text-white shadow-lg scale-110";
  const inactiveClass = "text-[#2e2f2f] dark:text-stone-400 hover:bg-[#fb9523]/10";

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 pb-6 pt-2 bg-gradient-to-r from-[#c26a2e] to-[#a5541f] backdrop-blur-xl rounded-t-[3rem] shadow-[0_-4px_32px_rgba(46,47,47,0.15)]">
      <Link to="/" className={`${baseClass} ${isActive('/') ? activeClass : inactiveClass}`}>
        <span className="material-symbols-outlined">home</span>
      </Link>
      <Link to="/caninoteca" className={`${baseClass} ${isActive('/caninoteca') ? activeClass : inactiveClass}`}>
        <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>menu_book</span>
      </Link>
      <Link to="/pipicanes" className={`${baseClass} ${isActive('/pipicanes') ? activeClass : inactiveClass}`}>
        <span className="material-symbols-outlined">park</span>
      </Link>
      <Link to="/tiendas" className={`${baseClass} ${isActive('/tiendas') ? activeClass : inactiveClass}`}>
        <span className="material-symbols-outlined">storefront</span>
      </Link>
      <Link to="/perfil" className={`${baseClass} ${isActive('/perfil') ? activeClass : inactiveClass}`}>
        <span className="material-symbols-outlined">person</span>
      </Link>
    </nav>
  );
}