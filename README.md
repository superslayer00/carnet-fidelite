# Carnet — carte de fidélité mobile

Application mobile pour les petits commerces (cafés, salons, boutiques) : le
client cumule un tampon par visite, puis débloque une récompense au bout de
dix passages.

## Problème

Les cartes de fidélité en papier se perdent et prennent de la place dans le
portefeuille. Carnet les remplace par une carte simple sur téléphone : un
bouton pour ajouter un tampon, une grille lisible, et la récompense qui se
débloque à dix tampons.

## Fonctionnalités

- Carte de fidélité avec dix tampons, un par visite.
- Bouton « Ajouter un tampon » : le tampon se remplit et la carte indique combien il en reste.
- Bouton « Annuler le dernier tampon » en cas d'erreur.
- À dix tampons, le bouton devient « Utiliser ma récompense » : la carte se
  vide et le compteur de récompenses augmente.
- Compteurs : récompenses utilisées et date du dernier passage.
- Réinitialisation de la carte avec confirmation.
- Données enregistrées sur l'appareil avec AsyncStorage : la carte est
  conservée même sans connexion.

## Stack

- Expo SDK 58, React Native 0.88, React 19
- TypeScript
- AsyncStorage pour la sauvegarde locale
- Vitest pour les tests de la logique
- Export web d'Expo, hébergé sur Firebase Hosting

## Ce que j'ai fait

- Logique de la carte isolée dans `src/lib/card.ts` (fonctions pures :
  `addStamp`, `removeLastStamp`, `redeemReward`, `parseCard`) avec 11 tests
  dans `src/lib/card.test.ts`.
- Sauvegarde locale dans `src/storage.ts`, avec lecture tolérante aux données
  abîmées.
- Interface dans `App.tsx` : carte sombre, grille de tampons, boutons
  accessibles (libellés, cible tactile de 44 points) et messages de
  confirmation.
- Thème dans `src/theme.ts` : fond crème, carte vert forêt, tampons dorés,
  titres en serif.

## Usage de l'IA

J'ai utilisé un assistant IA de code pour la structure du projet, du code et
les tests. J'ai vérifié chaque étape en local (tests, typecheck, lint, export
web) avant de pousser et de déployer.

## Limites

- Une seule carte et un seul commerce (nom fixe dans l'interface).
- Pas de compte ni de serveur : la carte est liée à l'appareil, elle n'est
  pas synchronisée entre plusieurs téléphones.
- Pas encore d'application publiée sur les stores : le projet tourne avec
  Expo Go et en version web.

## Lancer en local

```bash
npm install
npm start        # ouvre Expo (QR code pour Expo Go, touche w pour le web)
```

### Tester sur un téléphone avec Expo Go

1. Installer Expo Go depuis l'App Store ou le Play Store.
2. Mettre le téléphone et l'ordinateur sur le même Wi-Fi.
3. Scanner le QR code affiché par `npm start` avec l'appareil photo (ou
   « Scan QR code » dans Expo Go sur Android).
4. Si le réseau bloque la connexion : `npx expo start --tunnel`, puis scanner
   le nouveau QR code.

Le simulateur iOS demande Xcode (`npm run ios`).

Autres commandes :

```bash
npm test         # tests de la logique de la carte
npm run typecheck
npx expo lint
npm run build:web   # export web dans dist/
```

## Démo

Lien : https://carnet-fid.web.app

Le site est la version web de l'application (même code React Native, export
statique d'Expo), hébergée sur Firebase Hosting. Pour redéployer :

```bash
npm run build:web
firebase deploy --only hosting
```

## Captures

| Carte vide | Carte complète | Récompense utilisée |
| --- | --- | --- |
| ![Carte vide](docs/carte-vide-iphone.png) | ![Carte complète](docs/carte-complete-iphone.png) | ![Récompense utilisée](docs/recompense-utilisee-iphone.png) |

Captures au format iPhone 16 (393 × 852 points, densité 3×), prises dans
Chrome en émulation mobile sur la version web. Le rendu dans Expo Go est le
même, car il s'agit du même code React Native.
