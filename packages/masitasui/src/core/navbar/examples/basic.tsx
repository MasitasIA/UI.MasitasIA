import { Navbar, NavbarLink } from '../navbar';
import { Button } from '../../button/button';

export default function NavbarBasicExample() {
  return (
    <Navbar
      brand={<span>MASITAS.UI</span>}
      actions={<Button size="sm">Instalar</Button>}
    >
      <NavbarLink href="#docs" active>
        Docs
      </NavbarLink>
      <NavbarLink href="#catalogo">Catálogo</NavbarLink>
      <NavbarLink href="#temas">Temas</NavbarLink>
    </Navbar>
  );
}
