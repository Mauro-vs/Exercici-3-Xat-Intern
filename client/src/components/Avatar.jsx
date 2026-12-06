// Mismo nombre → mismo color siempre (hash del texto a un tono de 0 a 359)
function hueFrom(text) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) % 360;
  return hash;
}

export default function Avatar({ name, size = 'md', online }) {
  return (
    <span
      className={`avatar avatar-${size}`}
      // Variable CSS dinámica: el color depende del usuario
      style={{ '--avatar-hue': hueFrom(name) }}
      aria-hidden="true"
    >
      {name.slice(0, 2)}
      {online !== undefined && <span className={`avatar-status${online ? ' online' : ''}`} />}
    </span>
  );
}
