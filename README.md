# HA Epure

Un tableau de bord Home Assistant épuré, à l'esthétique **carbone et ambre** : cadrans, interrupteurs à LED, afficheurs numériques lumineux.

Une seule carte suffit. Elle lit l'entité qu'on lui donne et choisit toute seule l'affichage adapté : bouton rotatif pour une lumière, jauge pour une température, anneau pour une climatisation, etc.

HA Epure ne réimplémente rien. Home Assistant gère déjà la connexion à tes appareils, Tapo compris (voir [docs/tapo.md](docs/tapo.md)). La carte se contente d'afficher et de piloter ces entités.

> Projet non officiel, non affilié à TP-Link, Tapo ou Home Assistant.

---

## Affichage automatique selon le type d'entité

| Entité (domaine) | Widget | Interactions |
|---|---|---|
| `light.*` | Bouton rotatif de luminosité | Glisser, clavier, bouton marche/arrêt |
| `switch.*`, `input_boolean.*`, `fan.*`, `automation.*` | Interrupteur LED | Bascule |
| `sensor.*` en °C, °F, % ou classe température, humidité, batterie | Jauge analogique et chiffres | Lecture |
| `sensor.*` autre (énergie, puissance…) | Afficheur numérique | Lecture |
| `binary_sensor.*` (porte, mouvement…) | Voyant LED | Lecture |
| `climate.*` | Anneau de température, consigne ±, modes | Marche, consigne, mode |
| `weather.*` | Icône, température, prévisions 5 jours | Lecture |
| `media_player.*` | Titre, lecture, volume | Précédent, lecture/pause, suivant, volume |
| `cover.*` | Position, ouvrir/arrêter/fermer | Curseur de position |
| `input_number.*`, `number.*` | Afficheur et curseur | Réglage de valeur |
| `lock.*` | Verrou et état | Verrouiller, déverrouiller |
| `button.*`, `script.*`, `scene.*` | Bouton d'action | Déclenchement |
| Tout autre domaine | Afficheur numérique de l'état | Lecture |

Pour forcer un widget, utilise l'option `widget` (voir plus bas).

---

## Installation

### Option 1 : installation locale en une commande (le plus simple)

Cette méthode installe **Home Assistant et HA Epure d'un seul coup** sur une machine de ton réseau local (mini-PC, serveur maison, VM), avec Docker. Home Assistant est ensuite accessible sur le **port 80** : tu tapes simplement `http://IP_DE_LA_MACHINE`, sans numéro de port. Elle ne demande aucune connaissance de Docker.

**Ce qu'il te faut**

- une machine sous **Ubuntu 22.04 / 24.04** ou **Debian 12** (2 Go de RAM minimum, 4 Go confortable), sur le même réseau que tes appareils ;
- un accès à son terminal (directement ou en SSH) avec un utilisateur `root` ou disposant de `sudo` ;
- le **port 80 libre** : si Apache, Nginx ou WordPress tournent déjà sur la machine, le script s'arrête et te le dit (voir plus bas).

**Étape 1 : ouvre un terminal sur la machine**

Directement sur la machine, ou depuis ton ordinateur :

```bash
ssh utilisateur@IP_DE_LA_MACHINE
```

**Étape 2 : lance la commande d'installation**

```bash
curl -fsSL https://raw.githubusercontent.com/DaSilva129/DaSilva129-HomeAssistant/main/install.sh | sudo bash
```

Si tu es connecté en `root`, `sudo` n'est pas nécessaire, mais il ne gêne pas. Le script :

1. installe Docker s'il est absent ;
2. installe Home Assistant dans `/opt/homeassistant`, configuré sur le port 80, et le démarre ;
3. copie la carte `ha-epure.js` et le thème au bon endroit.

Compte 3 à 5 minutes. Pour **mettre à jour** la carte plus tard, relance exactement la même commande : tes données et ta configuration ne sont pas touchées.

**Étape 3 : crée ton compte Home Assistant**

Attends environ 2 minutes, puis ouvre `http://IP_DE_LA_MACHINE` dans le navigateur d'un appareil du même réseau, et suis l'assistant de création de compte. Pour connaître l'IP de la machine : `hostname -I`.

**Étape 4 : déclare la carte (une seule fois)**

1. Dans Home Assistant, va dans **Paramètres → Tableaux de bord → ⋮ → Ressources**. Si **Ressources** n'apparaît pas, active le **mode avancé** dans ton **Profil**.
2. Clique sur **Ajouter une ressource** :
   - URL : `/local/ha-epure/ha-epure.js`
   - Type : **Module JavaScript**
3. Recharge la page (Ctrl+F5).

**Étape 5 : utilise la carte**

Passe à la section [Utilisation](#utilisation). Pour le thème sombre, choisis **ha-epure** dans **Profil → Thème**, en mode sombre (le fichier est déjà en place).

#### Si le port 80 est déjà utilisé

Le script s'arrête avec un message d'erreur avant d'installer quoi que ce soit. Deux solutions :

- libérer le port 80 (arrêter le service qui l'utilise) ;
- ou choisir un autre port, par exemple 8123 :

  ```bash
  curl -fsSL https://raw.githubusercontent.com/DaSilva129/DaSilva129-HomeAssistant/main/install.sh | sudo HA_PORT=8123 bash
  ```

  L'adresse devient alors `http://IP_DE_LA_MACHINE:8123`.

Pour vérifier qui utilise le port 80 : `sudo ss -ltnp | grep ':80 '`.

#### Garder l'accès en local

- Ne fais **jamais** de redirection de port de ta box vers cette machine : Home Assistant en HTTP, sans chiffrement, ne doit pas être visible depuis Internet. Pour un accès à distance, utilise un VPN (WireGuard) ou Nabu Casa.
- Si tu installes sur un VPS, le port 80 serait ouvert à tout Internet. Dans ce cas, bloque-le avec le pare-feu (`sudo ufw allow OpenSSH && sudo ufw enable`) et accède à Home Assistant par un tunnel SSH : `ssh -L 8080:localhost:80 utilisateur@IP_DU_VPS`, puis `http://localhost:8080`.

#### Commandes utiles

```bash
cd /opt/homeassistant
sudo docker compose logs -f      # voir les journaux (Ctrl+C pour quitter)
sudo docker compose restart      # redémarrer Home Assistant
sudo docker compose pull && sudo docker compose up -d   # mettre Home Assistant à jour
```

#### Appareils Tapo

Comme la machine est sur ton réseau local, Home Assistant peut découvrir directement tes prises, ampoules et caméras Tapo. Voir [docs/tapo.md](docs/tapo.md).

### Option 2 : via HACS

Cette option convient à une installation de Home Assistant où HACS est déjà installé.

1. Dans HACS, ouvre **⋮ → Dépôts personnalisés**.
2. Colle l'URL `https://github.com/DaSilva129/DaSilva129-HomeAssistant` et choisis la catégorie **Tableau de bord** (*Dashboard*).
3. Installe **HA Epure**, puis recharge le navigateur (Ctrl+F5).

### Option 3 : installation manuelle

1. Copie `dist/ha-epure.js` dans `/config/www/ha-epure/ha-epure.js`.
2. Va dans **Paramètres → Tableaux de bord → ⋮ → Ressources**, puis **Ajouter une ressource** :
   - URL : `/local/ha-epure/ha-epure.js`
   - Type : **Module JavaScript**
3. Recharge le navigateur (Ctrl+F5).

### Thème sombre assorti (optionnel)

1. Copie `themes/ha-epure.yaml` dans `/config/themes/`.
2. Si ce n'est pas déjà fait, ajoute dans `configuration.yaml` :

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```

3. Redémarre Home Assistant ou recharge les thèmes, puis choisis **ha-epure** dans **Profil → Thème**, en mode sombre.

Pour de meilleurs chiffres, installe la police *Share Tech Mono* (et *Barlow Condensed* pour les libellés) sur ton système. Sans elles, la carte utilise une police de remplacement.

---

## Utilisation

Ajoute une carte dans ton tableau de bord, en mode YAML :

```yaml
type: custom:ha-epure-card
entity: light.tapo_bureau
name: Bureau
```

Un exemple complet se trouve dans [examples/dashboard.yaml](examples/dashboard.yaml).

### Options

| Option | Type | Défaut | Description |
|---|---|---|---|
| `entity` | texte | *obligatoire* | Identifiant de l'entité, par exemple `sensor.tapo_salon_temperature` |
| `name` | texte | nom de l'entité | Titre affiché sur la carte |
| `widget` | texte | `auto` | Force l'affichage : `light`, `switch`, `lamp`, `gauge`, `digital`, `climate`, `weather`, `media`, `cover`, `number`, `lock`, `run` |
| `min` | nombre | selon l'entité | Borne basse de la jauge ou du curseur |
| `max` | nombre | selon l'entité | Borne haute de la jauge ou du curseur |

---

## Brancher des appareils Tapo

Les prises, ampoules et capteurs Tapo passent par l'intégration **TP-Link** de Home Assistant. Les caméras passent par ONVIF ou RTSP. Le guide détaillé, avec la sécurité et le dépannage, est dans [docs/tapo.md](docs/tapo.md).

---

## Structure du projet

```
ha-epure/
├── dist/
│   └── ha-epure.js          # La carte (un seul fichier, sans compilation)
├── themes/
│   └── ha-epure.yaml        # Thème Home Assistant assorti
├── examples/
│   └── dashboard.yaml       # Exemple de tableau de bord
├── docs/
│   └── tapo.md              # Brancher les appareils Tapo
├── .github/workflows/
│   └── validate.yml         # Validation automatique HACS
├── install.sh               # Installation locale en une commande
├── hacs.json
├── LICENSE
└── README.md
```

---

## Développement

- Aucune étape de build : modifie `dist/ha-epure.js`, puis recharge le navigateur (Ctrl+F5).
- Vérification : ouvre la console du navigateur (F12). Au chargement, la carte affiche `HA EPURE v1.0.0`.
- Pour ajouter un type d'appareil, il suffit d'une entrée dans `DOMAIN_WIDGET` et d'une méthode `_nomDuWidget()` dans la classe `HaEpureCard`.

### Feuille de route

- [ ] Curseur de couleur (teinte) pour les ampoules RGB
- [ ] Éditeur visuel dans l'interface Lovelace
- [ ] Traduction en anglais
- [ ] Vue « par pièce » avec regroupement automatique

Les idées et les contributions sont les bienvenues. Ouvre une *issue* ou une *pull request*.

---

## Licence

MIT. Voir [LICENSE](LICENSE).
