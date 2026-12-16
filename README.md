# DysPlay

Application soeur de Révi : outils de compréhension des consignes, pensés pour un élève qui ne comprend pas tout le vocabulaire et le sens des consignes.

## Les 3 outils

1. **Verbes de consigne** : dictionnaire cherchable (justifier, comparer, déduire…) avec définition très simple, pictogramme emoji et exemple, bouton 🔊 pour écouter.
2. **Mots clés** : lexique par matière à consulter avant le cours ou l'exercice (PC 5e, Espagnol 5e).
3. **Mode Clair** : colle une consigne, l'app la découpe en étapes numérotées courtes, cochables une par une, avec lecture à voix haute par étape. L'original reste affiché. Aucune IA : découpage local, contrôle total.

## Ajouter du contenu

Tout est dans `js/data.js` : ajouter un verbe = une ligne dans `verbs`, une matière = une entrée dans `lexiques`. Bump `?v=` dans `index.html` à chaque modif.

## Déploiement

GitHub Pages : Settings → Pages → Deploy from branch → `main` / `root`.
