import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Stack,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';

const MIT_LICENSE_TEXT = `MIT License

Copyright (c) 2026 MasitasIA

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

export function LicensePage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="primary">LICENCIA OPEN SOURCE</Badge>
        <h1 className="docs-h1">Licencia {masitasConfig.license}</h1>
        <p className="docs-lead">
          {masitasConfig.name} es un proyecto open source desarrollado por {masitasConfig.author}.
          Podés usar, copiar, modificar e integrar los componentes tanto en proyectos personales como
          comerciales.
        </p>
      </Stack>

      <Grid columns={3} gap={4}>
        <Card>
          <CardHeader title="Permitido" action={<Badge tone="success">SÍ</Badge>} />
          <CardBody>
            Uso comercial, modificación libre del código instalado vía CLI, distribución y uso en
            proyectos privados o públicos.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Condición" action={<Badge tone="info">ATRIBUCIÓN</Badge>} />
          <CardBody>
            Conservar el aviso de copyright y el texto de la licencia MIT en copias sustanciales del
            software.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Limitación" action={<Badge tone="warning">SIN GARANTÍA</Badge>} />
          <CardBody>
            El software se entrega &ldquo;tal cual&rdquo;, sin garantía expresa ni implícita ni
            responsabilidad por daños derivados de su uso.
          </CardBody>
        </Card>
      </Grid>

      <Alert tone="info" title="Atribución tipográfica">
        {masitasConfig.name} autoaloja la fuente display <strong>Silkscreen</strong> (pesos 400 y
        700) y la fuente de texto <strong>Quicksand</strong> (variable 400–700 en formato{' '}
        <code>.woff2</code>), ambas distribuidas bajo la licencia{' '}
        <strong>SIL Open Font License 1.1 (OFL-1.1)</strong>. Al ejecutar{' '}
        <code>{masitasConfig.cliCommand} init</code>, el archivo <code>OFL.txt</code> se copia junto
        a las fuentes.
      </Alert>

      <Stack gap={2}>
        <h2 className="docs-h2">Texto completo de la licencia</h2>
        <CodeBlock label="LICENSE (MIT)" code={MIT_LICENSE_TEXT} />
      </Stack>
    </Stack>
  );
}
