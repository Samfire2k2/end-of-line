# Ce qui demeure

Une expérience de lecture statique réalisée avec Astro, MDX et TypeScript. Le récit reste du HTML accessible; les transitions visuelles sont dessinées en SVG et CSS.

## Développement local

Depuis ce dossier :

```powershell
npm.cmd ci
npm.cmd run dev
```

Le serveur Astro affiche l'adresse locale à ouvrir. Pour vérifier le projet et générer le site :

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd run preview
```

Le résultat de production se trouve dans `dist/`.

## Publication

Le workflow du dépôt, `.github/workflows/deploy-pages.yml`, construit cette application puis ajoute son résultat à `/Ce-Qui-Demeure/` dans le site GitHub Pages. Les autres contenus publiés à la racine du dépôt sont conservés.

Dans **Settings → Pages**, choisir **GitHub Actions** comme source de publication. Les chemins de production sont configurés pour le dépôt `Samfire2k2/end-of-line`.

## Modifier le récit et les scènes

- `src/content/ce-qui-demeure.mdx` contient le texte et les repères de scène.
- `src/components/Chapter.astro` définit la structure d'un chapitre.
- `src/components/SceneArtwork.astro` contient les illustrations SVG.
- `src/styles/global.css` définit la direction artistique et les transitions.
- `src/scripts/experience.ts` relie la progression de lecture aux scènes, sans bloquer la lecture si JavaScript est désactivé.

Les polices sont intégrées à la compilation avec Fontsource; le site ne dépend pas de requêtes vers Google Fonts ni d'un serveur applicatif.
