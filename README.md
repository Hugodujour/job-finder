# Cap 17 — carnet de candidatures

Un cockpit statique pour trier les offres autour de Tonnay-Boutonne, préparer un dossier de candidature et suivre les relances. Le dépôt contient aussi deux CV A4 prêts à exporter en PDF.

## Lancer le site

```powershell
python -m http.server 8080
```

Puis ouvrir <http://127.0.0.1:8080>.

Aucun build, aucune dépendance : HTML, CSS et JavaScript natifs.

## Fonctionnalités

- Offres classées par temps de trajet depuis Tonnay-Boutonne (15–25 min, 30–45 min, 50 min).
- Filtres contrat, télétravail, niveau, recherche plein texte.
- Dossier de candidature par offre : profil, lettre pré-remplie, checklist, statut, relance, notes.
- Registre des candidatures avec relances dues.
- Ajout manuel d’offres, export/import JSON, réinitialisation.
- Données stockées uniquement dans le navigateur (`localStorage`, clé `cap17.v1`).

## CV

- `cv/cv-java-angular.html` — version Java/Angular (Niort).
- `cv/cv-react-node.html` — version React/Node (La Rochelle).
- `cv/cv.css` — mise en page A4 commune, une page, lisible par un ATS.
- `cv/CV-Hugo-Java-Angular.pdf` et `cv/CV-Hugo-React-Node.pdf` — PDF générés.

Pour régénérer les PDF :

```powershell
powershell -ExecutionPolicy Bypass -File cv/export-pdf.ps1
```

Les CV contiennent des emplacements `[X]` à remplacer par de vrais chiffres. Voir `cv/CHIFFRES-A-TROUVER.md`.

## Structure

```text
index.html
assets/
  app.js
  data.js
  styles.css
cv/
  cv-java-angular.html
  cv-react-node.html
  cv.css
  *.pdf
  CHIFFRES-A-TROUVER.md
  PROJET-SPRING-ANGULAR.md
  README.md
AGENTS.md
```

## Notes

- Le site est volontairement sans framework pour rester simple à héberger (GitHub Pages, Netlify, etc.).
- Les offres de départ sont dans `assets/data.js` ; elles ne sont lues qu’au premier lancement. Ensuite, les données vivent dans le navigateur.
- Les CV sont des documents séparés : le site n’envoie pas de candidature à ta place.
