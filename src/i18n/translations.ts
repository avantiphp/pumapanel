import type { Language } from '../types/puma';

export interface Translations {
  brand: string;
  nav: {
    overview: string;
    apps: string;
    databases: string;
    templates: string;
    configs: string;
  };
  sidebar: {
    footprintTitle: string;
    footprintBudget: string;
    footprintHealthy: string;
    footprintExceeded: string;
    localSession: string;
    languageLabel: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    expandMenu: string;
    collapseMenu: string;
    exportJson: string;
    resetDemo: string;
    resetConfirm: string;
  };
  header: {
    workspace: string;
    deployApp: string;
    openConfigs: string;
  };
  status: {
    running: string;
    building: string;
    stopped: string;
    error: string;
    online: string;
    degraded: string;
  };
  overview: {
    title: string;
    subtitle: string;
    kpiActiveApps: string;
    kpiRunningDbs: string;
    kpiPanelRam: string;
    kpiSslRoutes: string;
    kpiRamTarget: string;
    topologyTitle: string;
    topologySubtitle: string;
    managerRole: string;
    agentRole: string;
    managerStack: string;
    agentStack: string;
    servicesTableTitle: string;
    servicesTableSubtitle: string;
    colService: string;
    colSource: string;
    colDomain: string;
    colResources: string;
    colStatus: string;
    colActions: string;
    actionLogs: string;
    actionRestart: string;
    actionConfig: string;
    noServices: string;
  };
  apps: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    emptyTitle: string;
    emptyDesc: string;
    newDeployBtn: string;
    selectAppHint: string;
    tabOverview: string;
    tabEnv: string;
    tabLogs: string;
    tabDomains: string;
    btnDeploy: string;
    btnRestart: string;
    btnStart: string;
    btnStop: string;
    btnDelete: string;
    confirmDelete: string;
    cancel: string;
    sourceLabel: string;
    portLabel: string;
    replicasLabel: string;
    cpuLabel: string;
    ramLabel: string;
    volumesLabel: string;
    noVolumes: string;
    envTitle: string;
    envSubtitle: string;
    envKeyPlaceholder: string;
    envValPlaceholder: string;
    envSecretLabel: string;
    envAddBtn: string;
    envBulkBtn: string;
    envExportBtn: string;
    envBulkTitle: string;
    envBulkHint: string;
    envBulkApply: string;
    envEmpty: string;
    envDuplicateErr: string;
    logsTitle: string;
    logsSubtitle: string;
    logsSearch: string;
    logsPause: string;
    logsResume: string;
    logsClear: string;
    logsDownload: string;
    logsEmpty: string;
    domainsTitle: string;
    domainsSubtitle: string;
    domainInputLabel: string;
    sslToggleLabel: string;
    saveDomainBtn: string;
    traefikLabelsPreview: string;
  };
  databases: {
    title: string;
    subtitle: string;
    catalogTitle: string;
    instancesTitle: string;
    provisionBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    modalTitle: string;
    nameLabel: string;
    versionLabel: string;
    dbNameLabel: string;
    createBtn: string;
    connectionString: string;
    volumePath: string;
    credentials: string;
    copyConn: string;
    copyPass: string;
    reveal: string;
    hide: string;
  };
  templates: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    deployOneClick: string;
    includesDb: string;
    port: string;
    ramLimit: string;
    modalTitle: string;
    appNameLabel: string;
    domainLabel: string;
    autoDbNote: string;
    confirmDeploy: string;
  };
  configs: {
    title: string;
    subtitle: string;
    osLabel: string;
    panelDbLabel: string;
    swarmLabel: string;
    acmeEmailLabel: string;
    baseDomainLabel: string;
    workersLabel: string;
    copyFile: string;
    downloadFile: string;
    downloadBundle: string;
    copiedToast: string;
    curlTitle: string;
    curlSubtitle: string;
    curlModeStandard: string;
    curlModeCustom: string;
    copyCurl: string;
    fileDescCompose: string;
    fileDescTraefik: string;
    fileDescCaddy: string;
    fileDescInstall: string;
    fileDescSystemd: string;
  };
  deployModal: {
    title: string;
    subtitle: string;
    appName: string;
    sourceMethod: string;
    sourceDockerfile: string;
    sourceCompose: string;
    sourceImage: string;
    sourceGit: string;
    sourceRefLabelImage: string;
    sourceRefLabelGit: string;
    gitBranch: string;
    dockerfileContent: string;
    composeContent: string;
    internalPort: string;
    memoryLimit: string;
    domain: string;
    enableSsl: string;
    initialEnv: string;
    cancel: string;
    submit: string;
    errNameRequired: string;
    errNameInvalid: string;
    errPortInvalid: string;
  };
  toasts: {
    copied: string;
    deployStarted: string;
    deployReady: string;
    restarted: string;
    stopped: string;
    started: string;
    deleted: string;
    saved: string;
    dbProvisioned: string;
    templateDeployed: string;
    workspaceReset: string;
    envImported: string;
  };
}

export const translations: Record<Language, Translations> = {
  pt: {
    brand: 'Puma Cloud',
    nav: {
      overview: 'Visão Geral',
      apps: 'Aplicações',
      databases: 'Bancos One-Click',
      templates: 'One-Click Apps',
      configs: 'Estúdio de Configs',
    },
    sidebar: {
      footprintTitle: 'Orçamento Manager + Agente',
      footprintBudget: 'Meta máxima: 256 MB',
      footprintHealthy: 'Dentro do limite',
      footprintExceeded: 'Acima da meta',
      localSession: 'Sessão local no navegador',
      languageLabel: 'Idioma',
      themeLabel: 'Tema',
      themeDark: 'Escuro',
      themeLight: 'Claro',
      expandMenu: 'Expandir menu',
      collapseMenu: 'Recolher menu',
      exportJson: 'Exportar Estado',
      resetDemo: 'Restaurar Demo',
      resetConfirm: 'Confirmar restauração?',
    },
    header: {
      workspace: 'Puma Cluster',
      deployApp: 'Novo Deploy',
      openConfigs: 'Gerar Configs',
    },
    status: {
      running: 'Em execução',
      building: 'Compilando',
      stopped: 'Parado',
      error: 'Falha',
      online: 'Online',
      degraded: 'Degradado',
    },
    overview: {
      title: 'Visão Geral do Cluster',
      subtitle: 'Controlador FrankenPHP, Agente Docker Socket e serviços ativos no seu servidor Linux.',
      kpiActiveApps: 'Aplicações Ativas',
      kpiRunningDbs: 'Bancos Provisionados',
      kpiPanelRam: 'Memória Painel + Agente',
      kpiSslRoutes: 'Rotas Traefik + SSL',
      kpiRamTarget: 'Limite arquitetural: 256 MB',
      topologyTitle: 'Arquitetura Controlador & Agente',
      topologySubtitle: 'Comunicação criptografada entre o painel FrankenPHP (PHP 8.6+) e o daemon CLI conectado ao Docker Socket.',
      managerRole: 'Controlador (Manager)',
      agentRole: 'Agente (Daemon CLI)',
      managerStack: 'FrankenPHP 8.6+ · API REST · Metadados',
      agentStack: 'PHP CLI · /var/run/docker.sock · systemd',
      servicesTableTitle: 'Serviços e Aplicações',
      servicesTableSubtitle: 'Gerenciamento rápido de containers, roteamento Traefik e consumo em tempo real.',
      colService: 'Serviço',
      colSource: 'Origem',
      colDomain: 'Domínio & Proxy',
      colResources: 'CPU / RAM',
      colStatus: 'Estado',
      colActions: 'Ações',
      actionLogs: 'Logs',
      actionRestart: 'Reiniciar',
      actionConfig: 'Configs',
      noServices: 'Nenhuma aplicação implantada ainda.',
    },
    apps: {
      title: 'Aplicações & Containers',
      subtitle: 'Gerencie deploys por Dockerfile, Compose, Imagem ou Git Push, variáveis de ambiente e logs em tempo real.',
      searchPlaceholder: 'Buscar por nome ou domínio...',
      filterAll: 'Todos',
      emptyTitle: 'Nenhuma aplicação encontrada',
      emptyDesc: 'Ajuste os filtros ou implante sua primeira aplicação containerizada.',
      newDeployBtn: 'Implantar Aplicação',
      selectAppHint: 'Selecione uma aplicação para inspecionar logs, variáveis e proxy.',
      tabOverview: 'Visão Geral',
      tabEnv: 'Variáveis (.env)',
      tabLogs: 'Logs ao Vivo',
      tabDomains: 'Domínios & Traefik',
      btnDeploy: 'Reimplantar',
      btnRestart: 'Reiniciar',
      btnStart: 'Iniciar',
      btnStop: 'Parar',
      btnDelete: 'Remover',
      confirmDelete: 'Confirmar remoção',
      cancel: 'Cancelar',
      sourceLabel: 'Método de Origem',
      portLabel: 'Porta Interna',
      replicasLabel: 'Réplicas (Swarm)',
      cpuLabel: 'Uso de CPU',
      ramLabel: 'Memória Alocada',
      volumesLabel: 'Volumes Persistentes',
      noVolumes: 'Nenhum volume montado.',
      envTitle: 'Variáveis de Ambiente',
      envSubtitle: 'Injetadas dinamicamente no container e refletidas no docker-compose gerado.',
      envKeyPlaceholder: 'CHAVE_EXEMPLO',
      envValPlaceholder: 'valor',
      envSecretLabel: 'Segredo',
      envAddBtn: 'Adicionar',
      envBulkBtn: 'Importar .env',
      envExportBtn: 'Baixar .env',
      envBulkTitle: 'Importar bloco .env',
      envBulkHint: 'Cole linhas no formato CHAVE=VALOR (comentários # são ignorados).',
      envBulkApply: 'Aplicar Variáveis',
      envEmpty: 'Nenhuma variável configurada para este container.',
      envDuplicateErr: 'Já existe uma variável com essa chave.',
      logsTitle: 'Stream de Logs do Container',
      logsSubtitle: 'Simulação de fluxo SSE via FrankenPHP + Agente Docker.',
      logsSearch: 'Filtrar mensagens...',
      logsPause: 'Pausar Stream',
      logsResume: 'Retomar Stream',
      logsClear: 'Limpar',
      logsDownload: 'Baixar .log',
      logsEmpty: 'Nenhum evento corresponde aos filtros atuais.',
      domainsTitle: 'Domínio, Proxy Reverso & SSL',
      domainsSubtitle: 'Roteamento automático via Traefik com certificados Let\'s Encrypt.',
      domainInputLabel: 'Domínio Primário',
      sslToggleLabel: 'Forçar HTTPS automático (Let\'s Encrypt)',
      saveDomainBtn: 'Atualizar Rota',
      traefikLabelsPreview: 'Labels Traefik geradas para este serviço',
    },
    databases: {
      title: 'Bancos de Dados One-Click',
      subtitle: 'Provisione instâncias isoladas com volumes persistentes e strings de conexão prontas.',
      catalogTitle: 'Provisionar Novo Banco',
      instancesTitle: 'Instâncias Provisionadas',
      provisionBtn: 'Provisionar',
      emptyTitle: 'Nenhum banco provisionado',
      emptyDesc: 'Escolha um mecanismo acima para criar um banco com volume persistente em um clique.',
      modalTitle: 'Provisionar Banco de Dados',
      nameLabel: 'Nome do Serviço (DNS)',
      versionLabel: 'Versão da Imagem',
      dbNameLabel: 'Nome do Schema / Banco',
      createBtn: 'Provisionar Agora',
      connectionString: 'String de Conexão Interna',
      volumePath: 'Volume Persistente',
      credentials: 'Credenciais',
      copyConn: 'Copiar URI',
      copyPass: 'Copiar Senha',
      reveal: 'Mostrar',
      hide: 'Ocultar',
    },
    templates: {
      title: 'Catálogo One-Click Apps',
      subtitle: 'Templates pré-configurados prontos para subir na sua VPS com domínio Traefik e persistência.',
      searchPlaceholder: 'Buscar template (WordPress, Ghost, n8n...)',
      deployOneClick: 'Implantar Template',
      includesDb: 'Banco recomendado',
      port: 'Porta',
      ramLimit: 'Limite RAM',
      modalTitle: 'Configurar One-Click App',
      appNameLabel: 'Nome do Container',
      domainLabel: 'Domínio de Acesso',
      autoDbNote: 'Um banco de dados dedicado será provisionado automaticamente se ainda não houver um compatível.',
      confirmDeploy: 'Subir Aplicação',
    },
    configs: {
      title: 'Estúdio Gerador de Configs',
      subtitle: 'Artefatos reais gerados em tempo real a partir dos seus apps, bancos e domínios configurados.',
      osLabel: 'Distribuição Linux Alvo',
      panelDbLabel: 'Banco do Painel',
      swarmLabel: 'Modo Docker Swarm',
      acmeEmailLabel: 'E-mail Let\'s Encrypt',
      baseDomainLabel: 'Domínio Base Wildcard',
      workersLabel: 'Workers FrankenPHP',
      copyFile: 'Copiar Arquivo',
      downloadFile: 'Baixar Arquivo',
      downloadBundle: 'Baixar Pacote (.json)',
      copiedToast: 'Conteúdo copiado para a área de transferência.',
      curlTitle: 'Instalação Direta via curl',
      curlSubtitle: 'Execute em uma VPS Linux limpa (Ubuntu, Debian ou Rocky Linux) para instalar o Puma Panel.',
      curlModeStandard: 'Comando Padrão',
      curlModeCustom: 'Com Parâmetros do Painel',
      copyCurl: 'Copiar Comando',
      fileDescCompose: 'Stack completo com Traefik, Controlador FrankenPHP, suas aplicações e bancos com volumes.',
      fileDescTraefik: 'Configuração estática e roteadores TLS dinâmicos do proxy reverso Traefik.',
      fileDescCaddy: 'Caddyfile do FrankenPHP (PHP 8.6+) em worker mode para o painel e stream SSE.',
      fileDescInstall: 'Script portátil de instalação do servidor (Docker, diretórios, banco de metadados e daemon).',
      fileDescSystemd: 'Unit systemd do Agente PHP CLI consumindo /var/run/docker.sock com teto de 256 MB.',
    },
    deployModal: {
      title: 'Novo Deploy de Aplicação',
      subtitle: 'Escolha o método de entrega e configure domínio Traefik e limites do container.',
      appName: 'Nome da Aplicação',
      sourceMethod: 'Método de Deploy',
      sourceDockerfile: 'Dockerfile',
      sourceCompose: 'Docker Compose',
      sourceImage: 'Imagem Docker',
      sourceGit: 'Git Push',
      sourceRefLabelImage: 'Imagem & Tag (ex: ghcr.io/org/app:latest)',
      sourceRefLabelGit: 'Repositório Git (HTTPS ou SSH)',
      gitBranch: 'Branch',
      dockerfileContent: 'Conteúdo do Dockerfile',
      composeContent: 'Trecho Docker Compose',
      internalPort: 'Porta do Container',
      memoryLimit: 'Limite de RAM (MB)',
      domain: 'Domínio Traefik',
      enableSsl: 'Ativar HTTPS Let\'s Encrypt',
      initialEnv: 'Variáveis iniciais (CHAVE=VALOR, uma por linha)',
      cancel: 'Cancelar',
      submit: 'Iniciar Build & Deploy',
      errNameRequired: 'Informe um nome para a aplicação.',
      errNameInvalid: 'Use apenas letras minúsculas, números e hífens.',
      errPortInvalid: 'Informe uma porta válida entre 1 e 65535.',
    },
    toasts: {
      copied: 'Copiado para a área de transferência.',
      deployStarted: 'Build iniciado no agente Docker.',
      deployReady: 'Aplicação implantada e saudável.',
      restarted: 'Container reiniciado com sucesso.',
      stopped: 'Container interrompido.',
      started: 'Container iniciado.',
      deleted: 'Recurso removido do workspace.',
      saved: 'Alterações salvas.',
      dbProvisioned: 'Banco provisionado com volume persistente.',
      templateDeployed: 'Template implantado no cluster.',
      workspaceReset: 'Workspace restaurado para o padrão de demonstração.',
      envImported: 'Variáveis importadas com sucesso.',
    },
  },
  en: {
    brand: 'Puma Cloud',
    nav: {
      overview: 'Overview',
      apps: 'Applications',
      databases: 'One-Click Databases',
      templates: 'One-Click Apps',
      configs: 'Config Studio',
    },
    sidebar: {
      footprintTitle: 'Manager + Agent Budget',
      footprintBudget: 'Max target: 256 MB',
      footprintHealthy: 'Within budget',
      footprintExceeded: 'Over target',
      localSession: 'Local browser session',
      languageLabel: 'Language',
      themeLabel: 'Theme',
      themeDark: 'Dark',
      themeLight: 'Light',
      expandMenu: 'Expand menu',
      collapseMenu: 'Collapse menu',
      exportJson: 'Export State',
      resetDemo: 'Reset Demo',
      resetConfirm: 'Confirm reset?',
    },
    header: {
      workspace: 'Puma Cluster',
      deployApp: 'New Deploy',
      openConfigs: 'Config Studio',
    },
    status: {
      running: 'Running',
      building: 'Building',
      stopped: 'Stopped',
      error: 'Error',
      online: 'Online',
      degraded: 'Degraded',
    },
    overview: {
      title: 'Cluster Overview',
      subtitle: 'FrankenPHP Manager, Docker Socket Agent, and active workloads across your Linux server.',
      kpiActiveApps: 'Active Applications',
      kpiRunningDbs: 'Provisioned Databases',
      kpiPanelRam: 'Panel + Agent Memory',
      kpiSslRoutes: 'Traefik + SSL Routes',
      kpiRamTarget: 'Architectural cap: 256 MB',
      topologyTitle: 'Manager & Agent Architecture',
      topologySubtitle: 'Encrypted REST/WebSocket control plane between FrankenPHP (PHP 8.6+) and the local Docker socket CLI daemon.',
      managerRole: 'Controller (Manager)',
      agentRole: 'Node Agent (CLI Daemon)',
      managerStack: 'FrankenPHP 8.6+ · REST API · Metadata',
      agentStack: 'PHP CLI · /var/run/docker.sock · systemd',
      servicesTableTitle: 'Services & Applications',
      servicesTableSubtitle: 'Quick container lifecycle controls, Traefik proxy domains, and live resource metrics.',
      colService: 'Service',
      colSource: 'Source',
      colDomain: 'Domain & Proxy',
      colResources: 'CPU / RAM',
      colStatus: 'Status',
      colActions: 'Actions',
      actionLogs: 'Logs',
      actionRestart: 'Restart',
      actionConfig: 'Configs',
      noServices: 'No applications deployed yet.',
    },
    apps: {
      title: 'Applications & Containers',
      subtitle: 'Manage Dockerfile, Compose, Image, or Git Push deployments, environment variables, and live logs.',
      searchPlaceholder: 'Search by name or domain...',
      filterAll: 'All',
      emptyTitle: 'No applications found',
      emptyDesc: 'Adjust your filters or deploy your first containerized application.',
      newDeployBtn: 'Deploy Application',
      selectAppHint: 'Select an application to inspect logs, variables, and proxy routes.',
      tabOverview: 'Overview',
      tabEnv: 'Env Vars (.env)',
      tabLogs: 'Live Logs',
      tabDomains: 'Domains & Traefik',
      btnDeploy: 'Redeploy',
      btnRestart: 'Restart',
      btnStart: 'Start',
      btnStop: 'Stop',
      btnDelete: 'Delete',
      confirmDelete: 'Confirm delete',
      cancel: 'Cancel',
      sourceLabel: 'Deploy Source',
      portLabel: 'Internal Port',
      replicasLabel: 'Replicas (Swarm)',
      cpuLabel: 'CPU Usage',
      ramLabel: 'Allocated Memory',
      volumesLabel: 'Persistent Volumes',
      noVolumes: 'No volumes mounted.',
      envTitle: 'Environment Variables',
      envSubtitle: 'Injected dynamically into the container and mirrored in the generated docker-compose.',
      envKeyPlaceholder: 'EXAMPLE_KEY',
      envValPlaceholder: 'value',
      envSecretLabel: 'Secret',
      envAddBtn: 'Add',
      envBulkBtn: 'Import .env',
      envExportBtn: 'Download .env',
      envBulkTitle: 'Import .env block',
      envBulkHint: 'Paste lines in KEY=VALUE format (# comments are ignored).',
      envBulkApply: 'Apply Variables',
      envEmpty: 'No environment variables configured for this container.',
      envDuplicateErr: 'An environment variable with this key already exists.',
      logsTitle: 'Container Log Stream',
      logsSubtitle: 'Simulated SSE stream via FrankenPHP + Docker Agent.',
      logsSearch: 'Filter log lines...',
      logsPause: 'Pause Stream',
      logsResume: 'Resume Stream',
      logsClear: 'Clear',
      logsDownload: 'Download .log',
      logsEmpty: 'No log entries match the active filters.',
      domainsTitle: 'Domain, Reverse Proxy & SSL',
      domainsSubtitle: 'Automated Traefik routing with Let\'s Encrypt TLS certificates.',
      domainInputLabel: 'Primary Domain',
      sslToggleLabel: 'Force automatic HTTPS (Let\'s Encrypt)',
      saveDomainBtn: 'Update Route',
      traefikLabelsPreview: 'Generated Traefik labels for this service',
    },
    databases: {
      title: 'One-Click Databases',
      subtitle: 'Provision isolated database engines with persistent volumes and ready-to-use connection URIs.',
      catalogTitle: 'Provision New Database',
      instancesTitle: 'Provisioned Instances',
      provisionBtn: 'Provision',
      emptyTitle: 'No databases provisioned',
      emptyDesc: 'Select an engine above to spin up a persistent database in one click.',
      modalTitle: 'Provision Database',
      nameLabel: 'Service Name (DNS)',
      versionLabel: 'Image Version',
      dbNameLabel: 'Database / Schema Name',
      createBtn: 'Provision Now',
      connectionString: 'Internal Connection URI',
      volumePath: 'Persistent Volume',
      credentials: 'Credentials',
      copyConn: 'Copy URI',
      copyPass: 'Copy Password',
      reveal: 'Show',
      hide: 'Hide',
    },
    templates: {
      title: 'One-Click Apps Catalog',
      subtitle: 'Pre-configured application stacks ready to deploy with Traefik domains and persistent storage.',
      searchPlaceholder: 'Search templates (WordPress, Ghost, n8n...)',
      deployOneClick: 'Deploy Template',
      includesDb: 'Recommended DB',
      port: 'Port',
      ramLimit: 'RAM Limit',
      modalTitle: 'Configure One-Click App',
      appNameLabel: 'Container Name',
      domainLabel: 'Access Domain',
      autoDbNote: 'A companion database will be provisioned automatically if no compatible instance exists.',
      confirmDeploy: 'Launch App',
    },
    configs: {
      title: 'Config Generator Studio',
      subtitle: 'Production-ready artifacts compiled live from your workspace apps, databases, and domains.',
      osLabel: 'Target Linux Distro',
      panelDbLabel: 'Panel Metadata DB',
      swarmLabel: 'Docker Swarm Mode',
      acmeEmailLabel: 'Let\'s Encrypt Email',
      baseDomainLabel: 'Wildcard Base Domain',
      workersLabel: 'FrankenPHP Workers',
      copyFile: 'Copy File',
      downloadFile: 'Download File',
      downloadBundle: 'Download Bundle (.json)',
      copiedToast: 'Copied to clipboard.',
      curlTitle: 'Direct Install via curl',
      curlSubtitle: 'Run on a fresh Linux VPS (Ubuntu, Debian, or Rocky Linux) to bootstrap Puma Panel.',
      curlModeStandard: 'Standard Command',
      curlModeCustom: 'With Panel Parameters',
      copyCurl: 'Copy Command',
      fileDescCompose: 'Full stack including Traefik, FrankenPHP Controller, active apps, and persistent databases.',
      fileDescTraefik: 'Static entrypoints and dynamic Let\'s Encrypt TLS routing rules for Traefik.',
      fileDescCaddy: 'FrankenPHP (PHP 8.6+) worker mode Caddyfile serving the dashboard API and SSE logs.',
      fileDescInstall: 'Portable server bootstrap script (Docker, directories, metadata DB, and daemon).',
      fileDescSystemd: 'Systemd unit for the PHP CLI Agent consuming /var/run/docker.sock capped at 256 MB.',
    },
    deployModal: {
      title: 'New Application Deploy',
      subtitle: 'Choose a delivery method and configure Traefik routing and container limits.',
      appName: 'Application Name',
      sourceMethod: 'Deploy Method',
      sourceDockerfile: 'Dockerfile',
      sourceCompose: 'Docker Compose',
      sourceImage: 'Docker Image',
      sourceGit: 'Git Push',
      sourceRefLabelImage: 'Image & Tag (e.g. ghcr.io/org/app:latest)',
      sourceRefLabelGit: 'Git Repository (HTTPS or SSH)',
      gitBranch: 'Branch',
      dockerfileContent: 'Dockerfile Content',
      composeContent: 'Docker Compose Snippet',
      internalPort: 'Container Port',
      memoryLimit: 'RAM Limit (MB)',
      domain: 'Traefik Domain',
      enableSsl: 'Enable Let\'s Encrypt HTTPS',
      initialEnv: 'Initial env vars (KEY=VALUE, one per line)',
      cancel: 'Cancel',
      submit: 'Start Build & Deploy',
      errNameRequired: 'Please enter an application name.',
      errNameInvalid: 'Use lowercase letters, numbers, and hyphens only.',
      errPortInvalid: 'Enter a valid port between 1 and 65535.',
    },
    toasts: {
      copied: 'Copied to clipboard.',
      deployStarted: 'Build queued on Docker agent.',
      deployReady: 'Application deployed and healthy.',
      restarted: 'Container restarted.',
      stopped: 'Container stopped.',
      started: 'Container started.',
      deleted: 'Resource removed from workspace.',
      saved: 'Changes saved.',
      dbProvisioned: 'Database provisioned with persistent volume.',
      templateDeployed: 'Template deployed to cluster.',
      workspaceReset: 'Workspace restored to default demo state.',
      envImported: 'Environment variables imported.',
    },
  },
};
