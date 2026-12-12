import { Breadcrumb, BreadcrumbItem } from '../breadcrumb';

export default function BreadcrumbBasicExample() {
  return (
    <Breadcrumb>
      <BreadcrumbItem href="#inicio">Inicio</BreadcrumbItem>
      <BreadcrumbItem href="#componentes">Core UI</BreadcrumbItem>
      <BreadcrumbItem current>Breadcrumb</BreadcrumbItem>
    </Breadcrumb>
  );
}
