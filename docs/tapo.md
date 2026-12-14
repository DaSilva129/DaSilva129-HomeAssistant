# Brancher des appareils Tapo à Home Assistant

TP-Link ne fournit pas d'API locale officielle pour Tapo. La solution fiable est donc de laisser **Home Assistant** dialoguer avec les appareils, puis d'afficher les entités avec **HA Epure**. Aucun code Tapo n'est nécessaire dans ce projet.

Chaîne de fonctionnement :

```
Appareil Tapo → intégration Home Assistant → entité (switch.*, light.*, sensor.*…) → HA Epure
```

## 1. Prises, multiprises et ampoules

1. Va dans **Paramètres → Appareils et services → Ajouter une intégration**.
2. Cherche **TP-Link** (intégration officielle, couvre Kasa et Tapo).
3. Saisis l'e-mail et le mot de passe de ton compte Tapo.
4. Home Assistant découvre les appareils sur le réseau local. Les entités apparaissent, par exemple `switch.*` pour une prise ou `light.*` pour une ampoule. Les prises à mesure de consommation exposent aussi des `sensor.*`.

Points à connaître :

- Vérifie que ton modèle figure dans la liste de la documentation officielle de l'intégration TP-Link. Les nouveaux modèles peuvent arriver plus tard.
- Home Assistant et les appareils doivent être sur le même réseau. Évite d'isoler les appareils sur un réseau invité qui bloque la communication locale.
- Certains modèles récents demandent les identifiants du compte Tapo. Ces identifiants sont stockés dans Home Assistant : utilise si possible un compte dédié.

## 2. Caméras Tapo

- Dans l'application Tapo, ouvre les paramètres avancés de la caméra et crée un **compte caméra**. C'est un identifiant distinct de ton compte Tapo, réservé à l'accès local.
- Ajoute la caméra via l'intégration **ONVIF** de Home Assistant, ou en flux **RTSP** :
  `rtsp://UTILISATEUR:MOTDEPASSE@IP_CAMERA:554/stream1` (`stream2` pour le flux basse résolution).
- Pour les fonctions avancées (rotation PTZ, détection), une intégration communautaire **Tapo Control** est disponible via HACS.

## 3. Capteurs, hub et autres appareils Tapo

La prise en charge des capteurs et des hubs Tapo dépend du modèle et évolue dans le temps. Vérifie d'abord la liste de l'intégration TP-Link. Si ton matériel n'y figure pas, cherche une intégration communautaire dans HACS.

## 4. Sécurité

- Place les objets connectés sur un réseau séparé (VLAN ou Wi-Fi invité). Ils fonctionnent en local et n'ont pas besoin d'un accès direct à Internet.
- Ne fais **jamais** de redirection de port de ta box vers Home Assistant. Pour un accès à distance, utilise un VPN (WireGuard) ou Nabu Casa.
- Utilise des mots de passe uniques et garde les firmwares à jour.
- Ne publie jamais `secrets.yaml`, tes identifiants ou tes adresses IP privées sur GitHub. Le fichier `.gitignore` du projet exclut déjà `secrets.yaml`.

## 5. Dépannage

- **Appareil introuvable** : vérifie que Home Assistant et l'appareil sont sur le même sous-réseau, que le pare-feu ne bloque pas les échanges locaux, puis recharge l'intégration.
- **Entité « indisponible »** : vérifie que l'appareil répond dans l'application Tapo, puis recharge l'intégration depuis sa page de configuration.
- **Carte « Entité introuvable »** : l'`entity` de la carte ne correspond à aucune entité. Copie l'identifiant exact depuis Paramètres → Appareils et services → Entités.
