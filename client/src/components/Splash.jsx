import Logo from './Logo.jsx';

// Pantalla mientras se comprueba la sesión guardada
export default function Splash() {
  return (
    <div className="splash" role="status" aria-label="Cargando">
      <Logo size={44} />
    </div>
  );
}
