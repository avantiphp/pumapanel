import { useCallback, useEffect, useState } from 'react';
import { createInitialWorkspaceState, DATABASE_CATALOG } from '../data/seed';
import type {
  DatabaseEngine,
  DatabaseInstance,
  EnvVar,
  GeneratorSettings,
  Language,
  LogEntry,
  LogLevel,
  OneClickTemplateDef,
  ServiceRecord,
  SourceType,
  ThemeMode,
  WorkspaceState,
} from '../types/puma';

const STORAGE_KEY = 'puma_paas_state_v1';

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function generatePassword(len = 14): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function loadState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialWorkspaceState();
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.services)) {
      return createInitialWorkspaceState();
    }
    return {
      ...parsed,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
    };
  } catch {
    return createInitialWorkspaceState();
  }
}

export interface NewDeployInput {
  name: string;
  sourceType: SourceType;
  sourceRef: string;
  gitBranch?: string;
  dockerfileSnippet?: string;
  composeSnippet?: string;
  internalPort: number;
  memoryLimitMb: number;
  domain: string;
  sslEnabled: boolean;
  envVars: EnvVar[];
}

export function useWorkspace() {
  const [state, setState] = useState<WorkspaceState>(() => loadState());
  const [logsPaused, setLogsPaused] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Simulated SSE log emitter + live CPU/RAM micro-telemetry for running apps
  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => {
        const runningServices = prev.services.filter((s) => s.status === 'running');
        if (runningServices.length === 0) return prev;

        const targetIdx = Math.floor(Math.random() * runningServices.length);
        const targetId = runningServices[targetIdx].id;

        const sampleMessages: Array<{ level: LogLevel; source: string; message: string }> = [
          { level: 'INFO', source: 'http', message: 'GET /healthz 200 OK (1.8ms)' },
          { level: 'INFO', source: 'traefik', message: 'Forwarding TLS request via puma-net bridge' },
          { level: 'INFO', source: 'agent', message: 'Container cgroup heartbeat nominal' },
          { level: 'WARN', source: 'worker', message: 'Request queue latency spike 48ms (recovered)' },
        ];
        const picked = sampleMessages[Math.floor(Math.random() * sampleMessages.length)];

        return {
          ...prev,
          services: prev.services.map((svc) => {
            if (svc.status !== 'running') return svc;
            const cpuDelta = (Math.random() - 0.48) * 1.4;
            const memDelta = Math.round((Math.random() - 0.5) * 4);
            const nextCpu = Math.max(1.2, Math.min(89, Number((svc.cpuPercent + cpuDelta).toFixed(1))));
            const nextMem = Math.max(32, Math.min(svc.memoryLimitMb - 16, svc.memoryMb + memDelta));

            if (!logsPaused && svc.id === targetId) {
              const newLog: LogEntry = {
                id: uid('log'),
                timestamp: nowTime(),
                level: picked.level,
                source: picked.source,
                message: picked.message,
              };
              const nextLogs = [...svc.logs, newLog].slice(-120);
              return { ...svc, cpuPercent: nextCpu, memoryMb: nextMem, logs: nextLogs };
            }

            return { ...svc, cpuPercent: nextCpu, memoryMb: nextMem };
          }),
        };
      });
    }, 3200);

    return () => window.clearInterval(timer);
  }, [logsPaused]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setState((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  }, []);

  const updateGeneratorSettings = useCallback((patch: Partial<GeneratorSettings>) => {
    setState((prev) => ({
      ...prev,
      generator: { ...prev.generator, ...patch },
    }));
  }, []);

  const triggerBuildSequence = useCallback((serviceId: string, sourceLabel: string) => {
    const step1: LogEntry = {
      id: uid('log'),
      timestamp: nowTime(),
      level: 'INFO',
      source: 'agent',
      message: `Starting build pipeline (${sourceLabel})...`,
    };
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId
          ? { ...s, status: 'building', logs: [...s.logs, step1].slice(-120), updatedAt: new Date().toISOString() }
          : s
      ),
    }));

    window.setTimeout(() => {
      const step2: LogEntry = {
        id: uid('log'),
        timestamp: nowTime(),
        level: 'INFO',
        source: 'docker',
        message: 'Layers cached & container attached to overlay network puma-net',
      };
      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === serviceId
            ? {
                ...s,
                logs: [...s.logs, step2].slice(-120),
              }
            : s
        ),
      }));
    }, 900);

    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) => {
          if (s.id !== serviceId) return s;
          const step3: LogEntry = {
            id: uid('log'),
            timestamp: nowTime(),
            level: 'INFO',
            source: 'traefik',
            message: `Route active: ${s.sslEnabled ? 'https' : 'http'}://${s.domain} -> :${s.internalPort}`,
          };
          return {
            ...s,
            status: 'running',
            cpuPercent: Number((4 + Math.random() * 8).toFixed(1)),
            memoryMb: Math.round(Math.min(s.memoryLimitMb * 0.35, 160)),
            updatedAt: new Date().toISOString(),
            logs: [...s.logs, step3].slice(-120),
          };
        }),
      }));
    }, 1800);
  }, []);

  const deployService = useCallback(
    (input: NewDeployInput): ServiceRecord => {
      const id = uid('svc');
      const newSvc: ServiceRecord = {
        id,
        name: input.name.trim().toLowerCase(),
        kind: 'app',
        sourceType: input.sourceType,
        sourceRef: input.sourceRef.trim(),
        gitBranch: input.gitBranch?.trim() || 'main',
        dockerfileSnippet: input.dockerfileSnippet,
        composeSnippet: input.composeSnippet,
        status: 'building',
        domain: input.domain.trim().toLowerCase(),
        sslEnabled: input.sslEnabled,
        internalPort: input.internalPort,
        replicas: 1,
        cpuPercent: 0,
        memoryMb: 0,
        memoryLimitMb: input.memoryLimitMb,
        envVars: input.envVars,
        volumes: [],
        logs: [],
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        services: [newSvc, ...prev.services],
      }));

      triggerBuildSequence(id, `${input.sourceType}: ${input.sourceRef || input.name}`);
      return newSvc;
    },
    [triggerBuildSequence]
  );

  const redeployService = useCallback(
    (serviceId: string) => {
      const svc = state.services.find((s) => s.id === serviceId);
      if (!svc) return;
      triggerBuildSequence(serviceId, `redeploy ${svc.sourceType}`);
    },
    [state.services, triggerBuildSequence]
  );

  const restartService = useCallback((serviceId: string) => {
    const entry: LogEntry = {
      id: uid('log'),
      timestamp: nowTime(),
      level: 'INFO',
      source: 'agent',
      message: 'Container restarted cleanly via Docker socket',
    };
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              status: 'running',
              cpuPercent: Number((3 + Math.random() * 6).toFixed(1)),
              memoryMb: s.memoryMb > 0 ? s.memoryMb : 96,
              updatedAt: new Date().toISOString(),
              logs: [...s.logs, entry].slice(-120),
            }
          : s
      ),
    }));
  }, []);

  const toggleServiceState = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => {
        if (s.id !== serviceId) return s;
        const nextRunning = s.status === 'stopped' || s.status === 'error';
        const entry: LogEntry = {
          id: uid('log'),
          timestamp: nowTime(),
          level: nextRunning ? 'INFO' : 'WARN',
          source: 'agent',
          message: nextRunning ? 'Container started by operator' : 'Container stopped gracefully (SIGTERM)',
        };
        return {
          ...s,
          status: nextRunning ? 'running' : 'stopped',
          cpuPercent: nextRunning ? 4.5 : 0,
          memoryMb: nextRunning ? 84 : 0,
          updatedAt: new Date().toISOString(),
          logs: [...s.logs, entry].slice(-120),
        };
      }),
    }));
  }, []);

  const updateServiceReplicas = useCallback((serviceId: string, replicas: number) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              replicas: Math.max(1, Math.min(8, replicas)),
              updatedAt: new Date().toISOString(),
            }
          : s
      ),
    }));
  }, []);

  const deleteService = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }));
  }, []);

  const updateServiceEnvVars = useCallback((serviceId: string, envVars: EnvVar[]) => {
    const entry: LogEntry = {
      id: uid('log'),
      timestamp: nowTime(),
      level: 'INFO',
      source: 'env',
      message: `Updated ${envVars.length} environment variables (container reload ready)`,
    };
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              envVars,
              updatedAt: new Date().toISOString(),
              logs: [...s.logs, entry].slice(-120),
            }
          : s
      ),
    }));
  }, []);

  const updateServiceDomain = useCallback(
    (serviceId: string, domain: string, sslEnabled: boolean) => {
      const cleanDomain = domain.trim().toLowerCase();
      const entry: LogEntry = {
        id: uid('log'),
        timestamp: nowTime(),
        level: 'INFO',
        source: 'traefik',
        message: `Updated router Host(\`${cleanDomain}\`) SSL=${sslEnabled ? 'on' : 'off'}`,
      };
      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === serviceId
            ? {
                ...s,
                domain: cleanDomain,
                sslEnabled,
                updatedAt: new Date().toISOString(),
                logs: [...s.logs, entry].slice(-120),
              }
            : s
        ),
      }));
    },
    []
  );

  const clearServiceLogs = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, logs: [] } : s)),
    }));
  }, []);

  const provisionDatabase = useCallback(
    (input: { name: string; engine: DatabaseEngine; version: string; databaseName: string }): DatabaseInstance => {
      const def = DATABASE_CATALOG.find((d) => d.engine === input.engine)!;
      const cleanName = input.name.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const db: DatabaseInstance = {
        id: uid('db'),
        name: cleanName,
        engine: input.engine,
        version: input.version,
        status: 'running',
        port: def.defaultPort,
        volumeName: `puma_${cleanName.replace(/-/g, '_')}_data`,
        hostPath: `/var/lib/puma/volumes/${cleanName}`,
        username: input.engine === 'redis' ? 'default' : 'puma_admin',
        password: `puma_${generatePassword(12)}`,
        databaseName: input.engine === 'redis' ? '0' : input.databaseName.trim() || 'app_db',
        memoryMb: input.engine === 'redis' ? 32 : 96,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        databases: [db, ...prev.databases],
      }));
      return db;
    },
    []
  );

  const toggleDatabaseState = useCallback((dbId: string) => {
    setState((prev) => ({
      ...prev,
      databases: prev.databases.map((db) =>
        db.id === dbId
          ? {
              ...db,
              status: db.status === 'running' ? 'stopped' : 'running',
              memoryMb: db.status === 'running' ? 0 : db.engine === 'redis' ? 32 : 96,
            }
          : db
      ),
    }));
  }, []);

  const deleteDatabase = useCallback((dbId: string) => {
    setState((prev) => ({
      ...prev,
      databases: prev.databases.filter((db) => db.id !== dbId),
    }));
  }, []);

  const deployOneClickTemplate = useCallback(
    (template: OneClickTemplateDef, appName: string, domain: string) => {
      const cleanName = appName.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const svcId = uid('svc');

      setState((prev) => {
        let nextDatabases = prev.databases;
        const extraEnv = [...template.defaultEnv].map((e) => ({ ...e, id: uid('env') }));

        if (template.recommendedDb) {
          const existingDb = prev.databases.find((d) => d.engine === template.recommendedDb);
          let targetDb = existingDb;
          if (!targetDb) {
            const def = DATABASE_CATALOG.find((d) => d.engine === template.recommendedDb)!;
            const dbName = `${cleanName}-db`;
            targetDb = {
              id: uid('db'),
              name: dbName,
              engine: template.recommendedDb,
              version: def.defaultVersion,
              status: 'running',
              port: def.defaultPort,
              volumeName: `puma_${dbName.replace(/-/g, '_')}_data`,
              hostPath: `/var/lib/puma/volumes/${dbName}`,
              username: 'puma_admin',
              password: `puma_${generatePassword(12)}`,
              databaseName: `${cleanName.replace(/-/g, '_')}_db`,
              memoryMb: 96,
              createdAt: new Date().toISOString(),
            };
            nextDatabases = [targetDb, ...prev.databases];
          }

          // Inject matching DB host/password if applicable
          const dbHostKey = extraEnv.find((e) => e.key.includes('HOST'));
          if (dbHostKey) dbHostKey.value = targetDb.name;
          extraEnv.push({
            id: uid('env'),
            key: 'PUMA_LINKED_DB_PASSWORD',
            value: targetDb.password,
            isSecret: true,
          });
        }

        const newSvc: ServiceRecord = {
          id: svcId,
          name: cleanName,
          kind: 'template',
          templateId: template.id,
          sourceType: 'image',
          sourceRef: template.image,
          status: 'building',
          domain: domain.trim().toLowerCase(),
          sslEnabled: true,
          internalPort: template.defaultPort,
          replicas: 1,
          cpuPercent: 0,
          memoryMb: 0,
          memoryLimitMb: template.memoryLimitMb,
          envVars: extraEnv,
          volumes: template.defaultVolumes.map((v) => ({
            id: uid('vol'),
            hostPath: v.hostPath.replace(template.id, cleanName),
            containerPath: v.containerPath,
          })),
          logs: [],
          updatedAt: new Date().toISOString(),
        };

        return {
          ...prev,
          databases: nextDatabases,
          services: [newSvc, ...prev.services],
        };
      });

      triggerBuildSequence(svcId, `1-click template ${template.name}`);
    },
    [triggerBuildSequence]
  );

  const resetWorkspace = useCallback(() => {
    const fresh = createInitialWorkspaceState();
    setState((prev) => ({
      ...fresh,
      language: prev.language,
      theme: prev.theme,
      sidebarCollapsed: prev.sidebarCollapsed,
    }));
  }, []);

  return {
    state,
    logsPaused,
    setLogsPaused,
    setLanguage,
    setTheme,
    toggleSidebarCollapsed,
    updateGeneratorSettings,
    deployService,
    redeployService,
    restartService,
    toggleServiceState,
    updateServiceReplicas,
    deleteService,
    updateServiceEnvVars,
    updateServiceDomain,
    clearServiceLogs,
    provisionDatabase,
    toggleDatabaseState,
    deleteDatabase,
    deployOneClickTemplate,
    resetWorkspace,
  };
}
