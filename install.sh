#!/usr/bin/env bash
# HA Epure : installation locale en une commande sur une machine Ubuntu / Debian.
#
# Ce script :
#   1. installe Docker (si absent) ;
#   2. installe Home Assistant dans /opt/homeassistant (conteneur Docker),
#      accessible sur le réseau local, sur le port 80 ;
#   3. télécharge la carte HA Epure et le thème dans la configuration.
#
# Il peut être relancé sans risque : il met alors la carte à jour
# et ne touche ni à ta configuration ni à tes données.
#
# Utilisation :
#   curl -fsSL https://raw.githubusercontent.com/DaSilva129/DaSilva129-HomeAssistant/main/install.sh | sudo bash

set -euo pipefail

REPO="DaSilva129/DaSilva129-HomeAssistant"
BRANCH="${HA_EPURE_BRANCH:-main}"
RAW="https://raw.githubusercontent.com/${REPO}/${BRANCH}"
INSTALL_DIR="${HA_DIR:-/opt/homeassistant}"
CONFIG_DIR="${INSTALL_DIR}/config"
HA_PORT="${HA_PORT:-80}"

info() { printf '\n\033[1;33m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31mErreur : %s\033[0m\n' "$*" >&2; exit 1; }

# --- Vérifications -----------------------------------------------------------

[ "$(id -u)" -eq 0 ] || fail "lance ce script avec sudo (voir la commande dans le README)."
command -v curl >/dev/null 2>&1 || { apt-get update -qq && apt-get install -y -qq curl; }

# --- 1. Docker ---------------------------------------------------------------

if command -v docker >/dev/null 2>&1; then
  info "Docker est déjà installé."
else
  info "Installation de Docker (1 à 2 minutes)..."
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker >/dev/null 2>&1 || true
docker compose version >/dev/null 2>&1 \
  || fail "le plugin « docker compose » est introuvable. Installe-le : apt install docker-compose-plugin"

# --- 2. Home Assistant -------------------------------------------------------

if [ ! -f "${INSTALL_DIR}/docker-compose.yml" ] && ss -ltn 2>/dev/null | grep -qE "[:.]${HA_PORT}[[:space:]]"; then
  fail "le port ${HA_PORT} est déjà utilisé (Apache, Nginx, WordPress...). Libère-le, ou relance avec un autre port : curl -fsSL ${RAW}/install.sh | sudo HA_PORT=8123 bash"
fi

info "Préparation de ${INSTALL_DIR}..."
mkdir -p "${CONFIG_DIR}/www/ha-epure" "${CONFIG_DIR}/themes"

TIMEZONE="$(timedatectl show -p Timezone --value 2>/dev/null || true)"
TIMEZONE="${TIMEZONE:-Europe/Paris}"

if [ ! -f "${INSTALL_DIR}/docker-compose.yml" ]; then
  cat > "${INSTALL_DIR}/docker-compose.yml" <<COMPOSE
services:
  homeassistant:
    container_name: homeassistant
    image: ghcr.io/home-assistant/home-assistant:stable
    volumes:
      - ./config:/config
      - /etc/localtime:/etc/localtime:ro
    environment:
      - TZ=${TIMEZONE}
    restart: unless-stopped
    network_mode: host
COMPOSE
fi

if [ ! -f "${CONFIG_DIR}/configuration.yaml" ]; then
  cat > "${CONFIG_DIR}/configuration.yaml" <<CONF
# Configuration de Home Assistant
default_config:

# Port d'accès (80 = http://IP_DE_LA_MACHINE, sans numéro de port)
http:
  server_port: ${HA_PORT}

# Thèmes (utilisé par le thème HA Epure)
frontend:
  themes: !include_dir_merge_named themes
CONF
else
  if ! grep -q "server_port" "${CONFIG_DIR}/configuration.yaml"; then
    printf '\n\033[1;33mAttention : pour utiliser le port %s, ajoute ceci à %s/configuration.yaml :\033[0m\n' "${HA_PORT}" "${CONFIG_DIR}"
    printf '  http:\n    server_port: %s\n' "${HA_PORT}"
  fi
  if ! grep -q "include_dir_merge_named themes" "${CONFIG_DIR}/configuration.yaml"; then
    printf '\n\033[1;33mAttention : ajoute ceci à %s/configuration.yaml pour activer le thème :\033[0m\n' "${CONFIG_DIR}"
    printf '  frontend:\n    themes: !include_dir_merge_named themes\n'
  fi
fi

# --- 3. Carte et thème HA Epure ----------------------------------------------

info "Téléchargement de la carte et du thème HA Epure..."
curl -fsSL "${RAW}/dist/ha-epure.js"    -o "${CONFIG_DIR}/www/ha-epure/ha-epure.js"
curl -fsSL "${RAW}/themes/ha-epure.yaml" -o "${CONFIG_DIR}/themes/ha-epure.yaml"

# --- 4. Démarrage ------------------------------------------------------------

info "Démarrage de Home Assistant..."
cd "${INSTALL_DIR}"
docker compose up -d

IP="$(hostname -I | awk '{print $1}')"
URL="http://${IP}"
[ "${HA_PORT}" = "80" ] || URL="${URL}:${HA_PORT}"

cat <<DONE

$(printf '\033[1;32m')Installation terminée !$(printf '\033[0m')

Home Assistant démarre (compte 2 à 5 minutes la première fois).
  - Adresse (depuis un appareil du même réseau) : ${URL}
  - Dossier : ${INSTALL_DIR}

Il reste une étape, à faire une seule fois dans l'interface :
  Paramètres → Tableaux de bord → ⋮ → Ressources → Ajouter une ressource
    URL  : /local/ha-epure/ha-epure.js
    Type : Module JavaScript

Ne redirige jamais ce port depuis ta box vers Internet : voir le README.
DONE
