import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../table';
import { Badge } from '../../../core/badge/badge';

export default function TableBasicExample() {
  return (
    <Table caption="Clasificación semanal" striped>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Jugador</TableHeaderCell>
          <TableHeaderCell>Rango</TableHeaderCell>
          <TableHeaderCell>Puntos</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>Ada_8bit</TableCell>
          <TableCell>
            <Badge tone="primary">S+</Badge>
          </TableCell>
          <TableCell>98.420</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>ChocoChip</TableCell>
          <TableCell>
            <Badge tone="secondary">A</Badge>
          </TableCell>
          <TableCell>84.110</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
