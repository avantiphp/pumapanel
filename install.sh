#!/usr/bin/env bash
set -euo pipefail

# Puma Panel / Puma Cloud Bootstrap Installer
# Usage: curl -fsSL https://raw.githubusercontent.com/avantiphp/pumapanel/v1.0.0/install.sh | bash

PUMA_DB="${PUMA_DB:-sqlite}"
PUMA_DOMAIN="${PUMA_DOMAIN:-puma.local}"
PUMA_EMAIL="${PUMA_EMAIL:-devops@puma.local}"
PUMA_SWARM="${PUMA_SWARM:-true}"
PUMA_WORKERS="${PUMA_WORKERS:-4}"

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (or via sudo bash)." >&2
  exit 1
fi

echo "==> Detecting Linux distribution..."
if [ -f /etc/os-release ]; then
  . /etc/os-release
  OS_ID="${ID:-ubuntu}"
else
  OS_ID="ubuntu"
fi

case "$OS_ID" in
  ubuntu|debian)
    apt-get update -y
    apt-get install -y ca-certificates curl gnupg git sqlite3
    if ! command -v docker >/dev/null 2>&1; then
      curl -fsSL https://get.docker.com | sh
    fi
    ;;
  rocky|rhel|centos|almalinux)
    dnf -y install dnf-plugins-core curl git sqlite
    if ! command -v docker >/dev/null 2>&1; then
      dnf config-manager --add-repo https://download.docker.com/linux/rhel/docker-ce.repo
      dnf -y install docker-ce docker-ce-cli containerd.io docker-compose-plugin
    fi
    ;;
  *)
    echo "Unsupported distribution: $OS_ID (supported: Ubuntu, Debian, Rocky Linux)" >&2
    exit 1
    ;;
esac

systemctl enable --now docker
mkdir -p /opt/puma /var/lib/puma/panel /var/lib/puma/volumes
chmod 750 /var/lib/puma

if [ "$PUMA_SWARM" = "true" ]; then
  docker swarm init --advertise-addr "$(hostname -I | awk '{print $1}')" || true
  docker network create --driver overlay --attachable puma-net || true
else
  docker network create puma-net || true
fi

echo "==> Puma Panel bootstrap prepared (DB=$PUMA_DB, Domain=$PUMA_DOMAIN, Workers=$PUMA_WORKERS)."
