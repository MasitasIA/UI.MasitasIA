import { Card, CardBody, CardFooter, CardHeader } from '../card';
import { Badge } from '../../badge/badge';
import { Button } from '../../button/button';

export default function CardBasicExample() {
  return (
    <Card style={{ maxWidth: 380 }}>
      <CardHeader
        title="Pack Dulce de Leche"
        subtitle="Incluye 12 sprites + paleta cálida"
        action={<Badge tone="secondary">PRO</Badge>}
      />
      <CardBody>
        Ideal para paneles de control, tiendas digitales y portfolios creativos con carácter propio.
      </CardBody>
      <CardFooter>
        <Button variant="ghost" size="sm">
          Detalles
        </Button>
        <Button size="sm">Instalar</Button>
      </CardFooter>
    </Card>
  );
}
