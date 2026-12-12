import { Alert } from '../alert';

export default function AlertBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Alert tone="info" title="Actualización disponible">
        El registro v1 incluye nuevos fondos animados.
      </Alert>
      <Alert tone="success" title="Build completado">
        Todos los módulos pasaron las auditorías de accesibilidad.
      </Alert>
      <Alert tone="warning" title="Atención">
        Revisá los cambios locales con npx masitasui diff antes de sobrescribir.
      </Alert>
    </div>
  );
}
