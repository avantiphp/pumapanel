# Project.md

## 1. Visão Geral
*   **Produto:** Plataforma PaaS Self-Hosted para gerenciamento de containers Docker.
*   **Objetivo:** Transformar uma VPS Linux simples em uma nuvem privada completa (estilo CapRover, Heroku, Easypanel).
*   **Público-alvo:** Desenvolvedores, DevOps e pequenas equipes que buscam deploy simplificado sem a complexidade do Kubernetes.

## 2. Stack Tecnológica
*   **Backend:** FrankenPHP (PHP 8.6+) — API REST e Daemon/Agent.
*   **Frontend:** Alpine.js, HTMX, Tailwind CSS (UI moderna e reativa sem SPA pesada).
*   **Infraestrutura:** Docker API, Docker Swarm (para cluster), Traefik (Reverse Proxy e SSL).
*   **Banco de Dados do Painel:** SQLite ou MySQL (para metadados da própria plataforma).

## 3. Funcionalidades Principais (Core)
*   **Deploy de Aplicações:** Suporte a Dockerfile, Docker Compose, Imagens Docker e Git Push.
*   **Gerenciamento de Redes e Proxy:** Configuração automática de domínios, rotas e SSL (Let's Encrypt) via Traefik.
*   **Bancos de Dados:** Provisionamento one-click de MySQL, PostgreSQL, Redis e MongoDB com persistência de volumes.
*   **Variáveis de Ambiente:** Injeção dinâmica de env vars nos containers.
*   **Logs e Monitoramento:** Visualização de logs em tempo real (via SSE/HTMX) e métricas básicas de CPU/RAM.
*   **One-Click Apps:** Templates pré-configurados (WordPress, Ghost, n8n, etc).

## 4. Arquitetura do Sistema
*   **Controlador (Manager):** 
    *   Roda a interface web via FrankenPHP (PHP + Tailwind + HTMX/Alpine).
    *   Gerencia o banco de dados de metadados, usuários e configurações globais.
*   **Agente (Node/Daemon):**
    *   Arquivo PHP CLI rodando em background (via systemd/supervisor).
    *   Consome a Docker Socket local para criar, escalar, restartar e monitorar containers.
    *   Comunica-se com o Controlador via API REST/WebSockets.

## 5. Requisitos Não-Funcionais
*   **Performance:** O painel e o agente devem consumir no máximo 256MB de RAM.
*   **Segurança:** Isolamento total de containers, autenticação JWT/Session no painel, comunicação criptografada entre Manager e Agent.
*   **UX/UI:** Navegação fluida sem reload de página (SPA-like) utilizando HTMX para requisições assíncronas e Alpine.js para interatividade local.
*   **Portabilidade:** Suporte a Ubuntu, Debian e Rocky Linux.