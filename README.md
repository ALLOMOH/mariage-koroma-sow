# Koroma Mandjou & Sow Awa · Invitation au mariage

Invitation en ligne inspirée de l'affiche : enveloppe bordeaux et or à ouvrir, puis une page à faire défiler
(annonce, programme en 4 étapes, compte à rebours, invocation, contacts) avec musique de fond.

Le ciel est interactif : cœurs et fleurs montent de gauche à droite ; **les cœurs suivent la souris
(ou le doigt), les fleurs la fuient**, un geste laisse une traînée de cœurs et un toucher en fait jaillir une gerbe.

Site statique : HTML, CSS et JavaScript, sans dépendance ni étape de construction.

## Voir le site en local

```powershell
python -m http.server 5522
```

Puis ouvrir http://localhost:5522

## Modifier le contenu

- Textes et programme : `index.html`. Chaque étape est un `<li class="event" data-start="...">` ;
  `data-start` (heure d'Abidjan = GMT, par exemple `2025-08-17T13:00:00Z`) sert aux badges
  « Prochaine étape » / « Célébré » et au compte à rebours.
- Couleurs : variables en haut de `css/style.css`
- Animations (ciel interactif, enveloppe, défilement) : `js/main.js`
- Photos : `assets/img/` · Affiche d'origine : `assets/originaux/`
- Après une modification de `css/style.css` ou `js/main.js`, augmenter le numéro `?v=` dans `index.html`
  pour que les téléphones ne gardent pas l'ancienne version.

## Musique de fond

`assets/audio/nasheed-alhamdulillah.mp3` : « Alhamdulillah », nasheed **uniquement vocal** (sans instrument)
de Jawad Syed (SyedsLife), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
([source Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jawad_Syed_-_Alhamdulilah_(Vocal_Only_Nasheed).flac)).
La licence demande de créditer l'artiste : la mention figure en bas de la page, à garder.

Pour la changer, remplacer le fichier ou le chemin dans `data-src` de la balise `<audio id="music">`.

## Liens directs

`#programme` ou `#contacts` à la fin de l'adresse ouvre directement la section, sans l'enveloppe.

## Mise en ligne (GitHub Pages)

Le site est publié depuis la branche `main`, dossier racine.
