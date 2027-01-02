# Firenze

Une balade en 3D dans le centre de Florence, à pied, en calèche, en vespa ou par les airs. Le jeu tourne dans le navigateur, sans installation.

![Menu du jeu](docs/apercu.jpg)

- Le centre historique d'après le plan réel d'OpenStreetMap : rues, places, quais de l'Arno, collines.
- Quatre photomatons argentiques Fotoautomatica : on s'installe, on choisit ses poses, et la bande de quatre photos tombe dans la fente.
- L’Hôtel Duomo, face à la cathédrale : ascenseur, réception et bar au premier étage, quatre chambres et deux suites avec balcon sur le dôme. L’intérieur est imaginé.
- Small Blender-made details everywhere: carved front doors that really open, lion-head knockers, intercoms and house numbers, set café tables and dishes, glazed street shrines, cast-iron drinking fountains.
- Des intérieurs à visiter : le Duomo, le Baptistère, Santa Croce, Santa Maria Novella, le Palazzo Vecchio, le Giunti Odeon, des boutiques, et les maisons et appartements avec leurs habitants.
- Une ville vivante : passants, terrasses, marché, manège, calèches, taxis, pigeons, chiens et chats, heure réglable du matin à la nuit.
- Une promenade à deux, entre deux PC de la même maison (version installée).

## Jouer

**En ligne** : ouvrir la page du site dans Chrome, Edge ou Firefox, sur un ordinateur avec une vraie carte graphique. Le premier chargement est long, car il y a beaucoup d'images et de statues à télécharger. Si l'image saccade, choisir « Fluide » dans Réglages.

**Sur son PC (Windows)** : télécharger le dossier (bouton vert « Code », puis « Download ZIP »), l'extraire, installer [Python](https://www.python.org/downloads/) s'il manque, puis double-cliquer sur `Lancer.bat`. Le jeu s'ouvre à l'adresse http://localhost:8768/.

**À deux** : il faut la version installée sur un des deux PC. Dans le menu, « Jouer à deux », puis « Ouvrir la partie », et ouvrir l'adresse affichée sur l'autre PC, branché sur la même box. Les passants, les pigeons et les habitants sont les mêmes sur les deux écrans. Ce mode n'est pas disponible sur la page en ligne, car GitHub Pages ne fait que distribuer des fichiers.

## Commandes

| Touche | Action |
| --- | --- |
| Z Q S D ou flèches | marcher |
| Maj | courir |
| Souris, molette | regarder, recul de la caméra |
| E | agir : entrer en calèche, s'asseoir, vespa, fenêtre à vin… |
| V | première ou troisième personne |
| M | carte ; un clic choisit une destination et trace le chemin |
| T, Maj + T | avancer, reculer l'heure |
| Tab | passer de Jules à Marie |
| F | drone (Jules) ou appareil photo (Marie) |
| G | album photo |
| N, H | musique, affichage |
| Échap | menu |

Une manette est reconnue dès qu'elle est branchée.

### Sur téléphone et tablette

Le jeu s'adapte aux écrans tactiles, à plat ou debout : manche à gauche pour marcher (poussé à fond, on court), glisser à droite pour regarder, bouton orange pour agir, mini-carte à toucher pour ouvrir la carte. Il faut un appareil récent et une bonne connexion : le premier chargement est lourd. Sur iPhone, « Ajouter à l'écran d'accueil » permet de jouer en plein écran.

## Crédits et licences

Ce projet assemble des éléments aux licences différentes. **Le jeu complet ne peut pas servir à un usage commercial**, à cause des scans de statues.

| Élément | Source | Licence |
| --- | --- | --- |
| Plan de la ville (`data/`) | © les contributeurs d'[OpenStreetMap](https://www.openstreetmap.org/copyright) | ODbL |
| Statues, chevaux, chiens | Scan the World et autres, liste dans `assets/statues/SOURCES.txt` | CC BY-NC-SA 4.0 pour la plupart |
| Sculptures des intérieurs | listes dans `assets/santacroce`, `assets/smn` et `assets/vecchio` (`SOURCES.txt`) | selon le fichier, souvent CC BY-NC-SA 4.0 |
| Peintures et fresques | Wikimedia Commons, liste dans `assets/CREDITS-IMAGES.txt` | domaine public, CC BY, CC BY-SA |
| Ange des photomatons (Raphaël) | Wikimedia Commons | domaine public |
| Crucifix du Duomo | musées de Małopolska | CC0 |
| Textures | [Poly Haven](https://polyhaven.com/) | CC0 |
| Personnages | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), © 2020 Microsoft | MIT, voir `assets/people/LICENCE-ROCKETBOX.txt` |
| Vêtements et éléments | MakeHuman | CC0 |
| Moteur 3D (`vendor/`) | [three.js](https://threejs.org/) | MIT, voir `vendor/THREE-LICENSE` |
| Occlusion ambiante | N8AO | CC0 |
| Musique et sons | créés par le jeu | |

Les noms de commerces viennent d'OpenStreetMap et sont écrits en lettres ordinaires. Ce projet n'est lié à aucun de ces commerces, musées ou monuments.
