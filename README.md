# Projet Drupal-coder

Page responsive inspirée de la maquette fournie avec le devoir. Le site conserve ses sections en HTML/CSS; le menu mobile et le formulaire bonus utilisent React.

## Lancer le projet

Node.js 20.19 ou plus récent est nécessaire. Ouvre PowerShell dans ce dossier puis exécute :

```powershell
npm.cmd install
npm.cmd run dev
```

Ouvre l’adresse affichée par Vite, généralement `http://127.0.0.1:5173`.

Pour créer la version publiable :

```powershell
npm.cmd run build
```

Le résultat est généré dans `dist`. `npm.cmd run preview` permet de vérifier localement cette version. Vite copie également les ressources d’origine dans `dist/project`.

## Organisation des fichiers

- `index.html` — sections de la page, formulaire de contact en bas, métadonnée de configuration du service et points de montage React.
- `styles.css` — styles du site, adaptation mobile, formulaire et fenêtre modale.
- `script.js` — interactions de la FAQ et envoi du formulaire situé en bas de page.
- `src/main.jsx` — menu React, formulaire modal, navigation de l’URL et animation de la fenêtre.
- `src/contactSlice.js` — état Redux du brouillon, de l’envoi, du succès et des erreurs.
- `src/store.js` — configuration du store Redux Toolkit.
- `src/form-endpoint.js` — vérification de l’URL commune aux deux formulaires.
- `vite.config.js` — configuration de Vite et copie des ressources pour la production.
- `project/img` — vidéo, icônes, photos, logos et autres images.
- `project/page.png`, `project/mobile.png`, `project/menu.png`, `project/mobile-menu.png` — maquettes du devoir.

## Partie bonus réalisée

- Les boutons « Laisser une demande » ouvrent une fenêtre React avec un formulaire adapté à la version mobile.
- `requestAnimationFrame` anime l’ouverture et la fermeture. Le point d’origine de l’animation tient compte de la position du bouton cliqué; le mouvement est réduit si le navigateur le demande.
- React Router inscrit l’ouverture dans l’URL avec `?contact=1`. Fermer la fenêtre ou utiliser le bouton « Retour » du navigateur rétablit l’URL précédente.
- Redux Toolkit gère le brouillon, le chargement, le succès et les erreurs. La saisie et le consentement sont conservés dans `localStorage`.
- L’envoi utilise `fetch`; le bouton est désactivé pendant la requête. En cas d’échec, les champs restent disponibles pour un nouvel essai.
- Le menu mobile est animé avec Framer Motion. Les menus déroulants restent accessibles au clavier.

## Configurer l’envoi des formulaires

Dans `index.html`, renseigne l’URL API dans cette balise :

```html
<meta name="form-endpoint" content="https://formcarry.com/s/MNNQf3KKUXD">
```

Le service doit accepter une requête `POST` contenant `FormData` et autoriser le site via CORS. Les formulaires du bas de page et de la fenêtre modale utilisent la même configuration.

Les formulaires du bas de page et de la fenêtre React utilisent l’endpoint Formcarry configuré ci-dessus.

## Librairies principales

React et React DOM pour les composants, Redux Toolkit et React Redux pour l’état, React Router pour l’URL, Framer Motion pour le menu, et Vite pour le développement et la compilation.
