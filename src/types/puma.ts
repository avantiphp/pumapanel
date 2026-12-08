export type Language = 'pt' | 'en';

export type ThemeMode = 'dark' | 'light';

export type NavSection = 'overview' | 'apps' | 'databases' | 'templates' | 'configs';

export type AppDetailTab = 'overview' | 'env' | 'logs' | 'domains';

export type SourceType = 'dockerfile' | 'compose' | 'image' | 'git';

export type ServiceStatus = 'running' | 'building' | 'stopped' | 'error';

export type DatabaseEngine = 'postgresql' | 'mysql' | 'redis' | 'mongodb';

export type TargetOS = 'ubuntu' | 'debian' | 'rocky';

export type PanelDatabase = 'sqlite' | 'mysql';

export type LogLevel = 'INFO' | 'WARN' | 'ERROR';

export interface EnvVar {
  id: string;
  key: string;
  value: string;
  isSecret: boolean;
}

export interface VolumeMount {
  id: string;
  hostPath: string;
  containerPath: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
}

export interface ServiceRecord {
  id: string;
  name: string;
  kind: 'app' | 'template';
  templateId?: string;
  sourceType: SourceType;
  sourceRef: string;
  dockerfileSnippet?: string;
  composeSnippet?: string;
  gitBranch?: string;
  status: ServiceStatus;
  domain: string;
  sslEnabled: boolean;
  internalPort: number;
  replicas: number;
  cpuPercent: number;
  memoryMb: number;
  memoryLimitMb: number;
  envVars: EnvVar[];
  volumes: VolumeMount[];
  logs: LogEntry[];
  updatedAt: string;
}

export interface DatabaseInstance {
  id: string;
  name: string;
  engine: DatabaseEngine;
  version: string;
  status: ServiceStatus;
  port: number;
  volumeName: string;
  hostPath: string;
  username: string;
  password: string;
  databaseName: string;
  memoryMb: number;
  createdAt: string;
}

export interface ClusterNode {
  id: string;
  hostname: string;
  role: 'manager' | 'agent';
  os: TargetOS;
  ipAddress: string;
  dockerVersion: string;
  frankenPhpRamMb: number;
  agentRamMb: number;
  totalRamMb: number;
  cpuCores: number;
  status: 'online' | 'degraded';
}

export interface GeneratorSettings {
  targetOs: TargetOS;
  panelDb: PanelDatabase;
  acmeEmail: string;
  baseDomain: string;
  swarmEnabled: boolean;
  frankenPhpWorkers: number;
}

export interface WorkspaceState {
  version: number;
  language: Language;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  services: ServiceRecord[];
  databases: DatabaseInstance[];
  nodes: ClusterNode[];
  generator: GeneratorSettings;
}

export interface OneClickTemplateDef {
  id: string;
  name: string;
  category: string;
  image: string;
  defaultPort: number;
  memoryLimitMb: number;
  descriptionPt: string;
  descriptionEn: string;
  recommendedDb?: DatabaseEngine;
  defaultEnv: Array<{ key: string; value: string; isSecret: boolean }>;
  defaultVolumes: Array<{ hostPath: string; containerPath: string }>;
}

export interface DatabaseCatalogDef {
  engine: DatabaseEngine;
  label: string;
  defaultVersion: string;
  versions: string[];
  defaultPort: number;
  imagePrefix: string;
  containerDataPath: string;
  descriptionPt: string;
  descriptionEn: string;
}
