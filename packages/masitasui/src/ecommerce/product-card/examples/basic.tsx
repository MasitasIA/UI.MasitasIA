import { useToast } from 'masitasui';
import { ProductCard } from '../product-card';

export default function BasicProductCard() {
  const { toast } = useToast();
  return (
    <div style={{ maxWidth: 290, width: '100%' }}>
      <ProductCard
        image="/demo/ecommerce/hoodie-crimson.jpg"
        alt="Buzo Streetwear Carmesí"
        category="Indumentaria"
        title="Buzo Streetwear Carmesí"
        price={54}
        compareAtPrice={72}
        rating={4.9}
        reviewCount={128}
        badge="TOP VENTAS"
        corners="pixel"
        onAddToCart={() =>
          toast({ tone: 'success', title: 'Agregado al carrito', description: 'Buzo Streetwear Carmesí ($54).' })
        }
      />
    </div>
  );
}
