# CV — mode d’emploi

Deux versions, une page chacune, pensées pour être lues par un ATS et par un humain :

- `cv-java-angular.html` / `CV-Hugo-Java-Angular.pdf` → offres Java/Angular (Niort, ESN, assurance).
- `cv-react-node.html` / `CV-Hugo-React-Node.pdf` → offres React/Node (La Rochelle, SaaS, produit).

## Modifier

1. Ouvrir le HTML dans un éditeur.
2. Remplacer les `[X]`, `[intitulé]`, `[établissement]`, `[ville]`, `[année]` par les vraies valeurs.
3. Vérifier que chaque techno listée sous une expérience y a bien été utilisée.
4. Régénérer les PDF :

```powershell
powershell -ExecutionPolicy Bypass -File export-pdf.ps1
```

Ou, à la main : ouvrir le HTML dans Chrome/Edge → `Ctrl+P` → Enregistrer en PDF → A4 → marges « Aucune » → graphiques d’arrière-plan activés.

## À compléter avant envoi

- [ ] Les chiffres `[X]` (voir `CHIFFRES-A-TROUVER.md`).
- [ ] Le titre exact du BTS, l’établissement et l’année.
- [ ] Le lien du portfolio (le header n’affiche que GitHub pour l’instant).
- [ ] Les niveaux de langue réels (le CV indique « courant » ; préciser B2/C1 si tu as un score).
- [ ] Vérifier que le PDF tient sur une page après chaque modification.
- [ ] Vérifier le texte du PDF en le copiant-collant : les mots ne doivent pas être coupés.

## Règles ATS respectées

- Une seule colonne, pas de tableau, pas de texte dans des images.
- Titres de sections standard : Compétences, Expériences, Projets, Formation.
- Police système, pas de letter-spacing sur le corps du texte.
- Liens cliquables mais aussi lisibles en texte.
- Dates au format `2024 – 2026`.

## Notes

- La version Java/Angular met en avant Spring Boot, Angular, PostgreSQL, les tests et l’Agile.
- La version React/Node met en avant React, TypeScript, Node/NestJS, les API REST et les projets.
- Les deux versions gardent les mêmes expériences ; seuls le titre, l’accroche, l’ordre des compétences et les projets changent.
