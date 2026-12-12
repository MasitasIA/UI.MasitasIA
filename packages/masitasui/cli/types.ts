export interface MasitasInstalledEntry {
  version: string;
  hash: string;
  localHash: string;
  files: string[];
}

export interface MasitasConfig {
  $schema?: string;
  language: 'tsx' | 'jsx';
  paths: {
    components: string;
    lib: string;
    styles: string;
  };
  css?: {
    autoImport?: boolean;
  };
  registry: string;
  installed: Record<string, MasitasInstalledEntry>;
}

export interface RegistryIndexItem {
  name: string;
  title: string;
  kind: 'component' | 'lib' | 'style';
  category: string | null;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  hash: string;
}

export interface RegistryIndex {
  schemaVersion: number;
  version: string;
  channel: string;
  fonts?: string[];
  categories: Record<string, string>;
  items: RegistryIndexItem[];
}

export interface RegistryFile {
  path: string;
  pathJs: string;
  type: 'component' | 'lib' | 'style';
  content: string;
  contentJs?: string;
}

export interface RegistryManifest {
  schemaVersion: number;
  name: string;
  title: string;
  version: string;
  kind: 'component' | 'lib' | 'style';
  category: string | null;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
  hash: string;
}

export { DEFAULT_REGISTRY_URL } from './defaults.js';
