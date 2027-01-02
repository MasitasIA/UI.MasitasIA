import { useState } from 'react';
import { CartItem } from '../cart-item';

export default function BasicCartItem() {
  const [qty, setQty] = useState(1);
  return (
    <div style={{ maxWidth: 440, width: '100%' }}>
      <CartItem
        image="/demo/ecommerce/keyboard-retro.jpg"
        title="Teclado Mecánico 75% Retro"
        variant="Switches Tactile · Crema / Menta"
        unitPrice={129}
        quantity={qty}
        onQuantityChange={setQty}
        corners="pixel"
      />
    </div>
  );
}
