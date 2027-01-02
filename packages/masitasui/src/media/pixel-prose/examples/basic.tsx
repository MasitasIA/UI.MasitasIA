import { PixelProse } from '../pixel-prose';

export default function BasicPixelProse() {
  return (
    <PixelProse size="md" maxWidth="md">
      <h2>Bitácora de diseño v1.3</h2>
      <p>
        Con <strong>PixelProse</strong> podés renderizar contenido editorial, notas de versión o
        artículos de blog manteniendo la jerarquía de <code>Silkscreen</code> en títulos y{' '}
        <code>Quicksand</code> en párrafos.
      </p>
      <blockquote>
        La legibilidad siempre está primero: bordes nítidos, alto contraste y medidas de línea
        controladas.
      </blockquote>
      <ul>
        <li>Citas destacadas con borde izquierdo en color primario.</li>
        <li>Bloques de código con desplazamiento horizontal seguro.</li>
      </ul>
    </PixelProse>
  );
}
