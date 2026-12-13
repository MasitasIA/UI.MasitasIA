import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import {
  Accordion,
  AccordionItem,
  Alert,
  Breadcrumb,
  BreadcrumbItem,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  FormField,
  HealthBar,
  Input,
  Pagination,
  PixelCard,
  Progress,
  Radio,
  RadioGroup,
  Slider,
  StatCard,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TabList,
  TabPanel,
  Tabs,
} from '../src';

describe('Accesibilidad ampliada (vitest-axe)', () => {
  it('Tabs, Accordion y Breadcrumb no tienen violaciones', async () => {
    const { container } = render(
      <div>
        <Breadcrumb>
          <BreadcrumbItem href="/">Inicio</BreadcrumbItem>
          <BreadcrumbItem current>Sección</BreadcrumbItem>
        </Breadcrumb>
        <Tabs defaultValue="a">
          <TabList aria-label="Opciones">
            <Tab value="a">Pestaña A</Tab>
            <Tab value="b">Pestaña B</Tab>
          </TabList>
          <TabPanel value="a">Contenido A</TabPanel>
          <TabPanel value="b">Contenido B</TabPanel>
        </Tabs>
        <Accordion>
          <AccordionItem title="Pregunta frecuente" open>
            Respuesta accesible.
          </AccordionItem>
        </Accordion>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Controles de formulario (Checkbox, Switch, RadioGroup, Slider, FormField) sin violaciones', async () => {
    const { container } = render(
      <form>
        <FormField label="Usuario" hint="Sin espacios">
          <Input defaultValue="masitas" />
        </FormField>
        <Checkbox label="Recordar sesión" />
        <Switch label="Modo turbo" />
        <RadioGroup name="nivel" legend="Nivel" defaultValue="1">
          <Radio value="1" label="Básico" />
          <Radio value="2" label="Avanzado" />
        </RadioGroup>
        <Slider label="Volumen" min={0} max={100} defaultValue={50} />
      </form>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Visualización de datos, tarjetas, alertas y paginación sin violaciones', async () => {
    const { container } = render(
      <div>
        <Alert tone="success" title="Listo">
          Operación completada.
        </Alert>
        <Card>
          <CardHeader title="Resumen" />
          <CardBody>Detalle de la tarjeta.</CardBody>
        </Card>
        <StatCard label="USUARIOS" value="1.240" delta="+12%" trend="up" />
        <PixelCard title="Ítem" rarity="epic" />
        <HealthBar value={7} max={10} label="Energía" />
        <Progress value={65} label="Avance" />
        <Table caption="Puntajes">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Jugador</TableHeaderCell>
              <TableHeaderCell>Puntos</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Masitas</TableCell>
              <TableCell>999</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Pagination page={2} totalPages={5} onPageChange={() => {}} />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
