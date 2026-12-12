import { Tab, TabList, TabPanel, Tabs } from '../tabs';

export default function TabsBasicExample() {
  return (
    <Tabs defaultValue="cli">
      <TabList aria-label="Método de instalación">
        <Tab value="cli">CLI + Registry</Tab>
        <Tab value="npm">Paquete npm</Tab>
      </TabList>
      <TabPanel value="cli">
        <code>npx masitasui add tabs</code>
      </TabPanel>
      <TabPanel value="npm">
        <code>{"import { Tabs } from 'masitasui';"}</code>
      </TabPanel>
    </Tabs>
  );
}
