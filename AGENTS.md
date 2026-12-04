# AGENTS.md

## Projet

Cockpit statique de recherche d’emploi (HTML/CSS/JS natifs, sans build) + deux CV A4 ATS-friendly.
Interface en français. Aucun framework, aucune dépendance npm.

## Commandes utiles

- Prévisualiser le site : `python -m http.server 8080` puis <http://127.0.0.1:8080>.
- Régénérer les PDF des CV : `powershell -ExecutionPolicy Bypass -File cv/export-pdf.ps1`.
- Vérifier qu’un CV tient sur une page :
  `python -c "from pypdf import PdfReader; print(len(PdfReader(r'cv/CV-Hugo-Java-Angular.pdf').pages))"`

## Architecture

- `index.html` : coquille de l’application, dialogues et formulaires.
- `assets/styles.css` : design system (papier cartographique, encre, accent rouge/pin).
- `assets/app.js` : état, rendu, filtres, dossiers, localStorage. Tout est vanilla JS.
- `assets/data.js` : offres de départ (`window.SEED_JOBS`), lues au premier lancement.
- `cv/*.html` + `cv/cv.css` : CV A4, une colonne, pensés pour l’ATS.
- Les PDF sont générés par Chrome/Edge headless ; ne pas les éditer à la main.

## Conventions

- État persistant : `localStorage` clé `cap17.v1`. Export/import JSON dans les réglages.
- Les offres de `data.js` ne sont pas modifiées par l’app ; les ajouts vont dans `customJobs`.
- Garder les deux CV synchronisés sur le fond (expériences, formation), avec des accents et des projets différents.
- Les `[X]` dans les CV sont volontaires : ce sont des chiffres à remplacer avec l’utilisateur.
- Toute modification de `cv/cv.css` doit être vérifiée en régénérant les PDF et en contrôlant qu’ils restent sur une page.
