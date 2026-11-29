// Catalogue des supports : filtre par niveau de stage.
// Utilisé par l'accueil (index.html) et par le catalogue intégré sur reperes-astro.fr (integration/).
// Chaque carte porte data-niveau="1" | "2" | "3" | "4" | "hors" ; la pastille « ★ n » vient de charte.css.

export const NIVEAUX = [
  { id: '1', nom: '1re étoile', titre: 'Stage 1re étoile (AFA) : sortir et utiliser son instrument, se repérer dans le ciel' },
  { id: '2', nom: '2e étoile', titre: 'Stage 2e étoile (AFA) : exploiter pleinement son instrument, optique, mécanique céleste, étoiles' },
  { id: '3', nom: '3e étoile', titre: 'Stage 3e étoile (AFA) : premières techniques d’acquisition, photo et prétraitement' },
  { id: '4', nom: '4e étoile', titre: 'Stage 4e étoile, propre à Repères-Astro : traitement des images avec Siril' },
  { id: 'hors', nom: 'Hors programme', titre: 'Supports qui ne relèvent d’aucun programme de stage' },
];

// zone : l'élément qui contient le sommaire et les rubriques.
// url : true pour lire et écrire le niveau choisi dans l'adresse (?niveau=2), pour partager un lien filtré.
export function filtreNiveaux(zone, { url = false } = {}) {
  const cartes = [...zone.querySelectorAll('.card[data-niveau]')];
  if (!cartes.length) return;
  const compte = (id) => cartes.filter((c) => c.dataset.niveau === id).length;

  const barre = document.createElement('div');
  barre.className = 'filtre-niveau';
  barre.setAttribute('role', 'group');
  barre.setAttribute('aria-label', 'Filtrer par niveau de stage');
  const libelle = document.createElement('span');
  libelle.className = 'libelle';
  libelle.textContent = 'Niveau';
  barre.append(libelle);

  const boutons = [{ id: '', nom: 'Tous', titre: 'Tous les supports' }, ...NIVEAUX].map((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.niveau = n.id;
    b.title = n.titre;
    const nb = n.id ? compte(n.id) : cartes.length;
    b.innerHTML = `${n.id && n.id !== 'hors' ? '★ ' : ''}${n.nom}<span class="nb">${nb}</span>`;
    if (!nb) b.disabled = true;
    b.addEventListener('click', () => appliquer(n.id, true));
    barre.append(b);
    return b;
  });
  const note = document.createElement('p');
  note.className = 'note';
  barre.append(note);

  const sommaire = zone.querySelector('.sommaire');
  if (sommaire) sommaire.after(barre);
  else zone.prepend(barre);

  function appliquer(id, memoriser) {
    if (id && !NIVEAUX.some((n) => n.id === id && compte(id))) id = '';
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.niveau === id)));
    cartes.forEach((c) => { c.hidden = !!id && c.dataset.niveau !== id; });
    // Une rubrique sans carte visible disparaît, avec son lien dans le sommaire.
    zone.querySelectorAll('.rubrique').forEach((r) => {
      r.hidden = !r.querySelector('.card:not([hidden])');
      const lien = sommaire?.querySelector(`a[href="#${r.id}"]`);
      if (lien) lien.hidden = r.hidden;
    });
    const niveau = NIVEAUX.find((n) => n.id === id);
    note.textContent = niveau ? `${niveau.titre}.` : '';
    note.hidden = !niveau;
    if (url && memoriser) {
      const u = new URL(location.href);
      if (id) u.searchParams.set('niveau', id);
      else u.searchParams.delete('niveau');
      history.replaceState(null, '', u);
    }
  }

  appliquer(url ? new URL(location.href).searchParams.get('niveau') ?? '' : '', false);
}
