import { useState } from 'react';
import { useToast } from 'masitasui';
import { CartSummary } from '../cart-summary';

export default function BasicCartSummary() {
  const { toast } = useToast();
  const [discount, setDiscount] = useState(0);

  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <CartSummary
        subtotal={124}
        shipping={12}
        discount={discount}
        freeShippingThreshold={150}
        couponPlaceholder="Probá MASITA15"
        corners="pixel"
        onApplyCoupon={(code) => {
          if (code.toUpperCase() === 'MASITA15') {
            setDiscount(15);
            toast({ tone: 'success', title: 'Cupón aplicado', description: 'Ahorraste $15 USD.' });
          } else {
            toast({ tone: 'warning', title: 'Cupón inválido', description: 'Probá con MASITA15.' });
          }
        }}
        onCheckout={() =>
          toast({ tone: 'success', title: 'Checkout iniciado', description: 'Redirigiendo al pago…' })
        }
        footerNote="Pago protegido · Devolución sin cargo por 30 días"
      />
    </div>
  );
}
