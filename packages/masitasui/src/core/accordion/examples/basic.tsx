import { Accordion, AccordionItem } from '../accordion';

export default function AccordionBasicExample() {
  return (
    <Accordion>
      <AccordionItem title="¿Necesito instalar toda la biblioteca?" open>
        No. Con npx masitasui add instalás únicamente los componentes que elijas y sus utilidades mínimas.
      </AccordionItem>
      <AccordionItem title="¿Puedo modificar los estilos CSS?">
        Sí. Cada componente copia su archivo .css dentro de @layer masitas, así tus selectores ganan sin !important.
      </AccordionItem>
    </Accordion>
  );
}
