import { Stack } from 'masitasui';
import { PriceTag } from '../price-tag';

export default function BasicPriceTag() {
  return (
    <Stack gap={3}>
      <PriceTag price={48} compareAtPrice={64} currency="USD" size="lg" />
      <PriceTag price={19} currency="USD" period="/mes" size="md" />
      <PriceTag price={29900} compareAtPrice={36000} currency="ARS" locale="es-AR" size="sm" />
    </Stack>
  );
}
