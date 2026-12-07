# Portfolio — Mohamed Jichi

Site personnel : développeur web full-stack et trader (méthode BTMM), créateur d'ADR Session Hunter.

En ligne : https://momo20-cloud.github.io/my-portfolio/

## Structure

- `site/index.html` : la page
- `site/assets/css/style.css` : les styles
- `site/assets/js/main.js` : menu mobile, animations, horloge des sessions
- `site/assets/img/` : images

Site statique, sans dépendance ni étape de build.

## Voir en local

Ouvrir `site/index.html` dans le navigateur, ou lancer `npx serve site`.

## Mise en ligne

Chaque push sur `main` publie le dossier `site/` sur la branche `gh-pages`
(workflow `.github/workflows/deploy.yml`). GitHub Pages sert cette branche.
