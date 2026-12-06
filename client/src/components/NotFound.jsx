import { Link } from 'react-router';
import { IconArrowLeft } from './icons.jsx';

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="not-found-code">404</p>
      <h1>Este canal no existe</h1>
      <p>La página que buscas no está aquí. Puede que el enlace esté mal escrito.</p>
      <Link to="/" className="button">
        <IconArrowLeft size={18} />
        Volver al chat
      </Link>
    </main>
  );
}
