/**
 * @file Neurones très discrets derrière les textes du CV, dessinés en 2D.
 */

const POINTS_MAX = 46;
const SURFACE_PAR_POINT = 26000; // en pixels carrés
const PORTEE = 190; // distance maximale entre deux points reliés, en pixels

/**
 * Crée un point qui dérive lentement.
 * @returns {{x: number, y: number, vx: number, vy: number}}
 */
function creerPoint() {
  const direction = Math.random() * Math.PI * 2;
  const vitesse = 0.05 + Math.random() * 0.1;
  return {
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    vx: Math.cos(direction) * vitesse,
    vy: Math.sin(direction) * vitesse,
  };
}

/**
 * Dessine le fond et l'anime tant qu'il est visible.
 * @param {{calme: boolean}} options calme : le dessin reste fixe
 */
export function dessinerFond({ calme }) {
  const canvas = document.querySelector('#fond');
  const piste = document.querySelector('#piste');
  const dessin = canvas.getContext('2d');
  let points = [];
  let largeur = 0;

  /** Avance chaque point. Celui qui sort d'un côté rentre de l'autre. */
  function deplacer() {
    for (const point of points) {
      point.x = (point.x + point.vx + innerWidth) % innerWidth;
      point.y = (point.y + point.vy + innerHeight) % innerHeight;
    }
  }

  /**
   * Trace un lien entre deux points proches, plus pâle quand ils s'éloignent.
   * @param {{x: number, y: number}} a
   * @param {{x: number, y: number}} b
   */
  function relier(a, b) {
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (distance >= PORTEE) return;
    dessin.strokeStyle = `rgb(95 208 255 / ${0.13 * (1 - distance / PORTEE)})`;
    dessin.beginPath();
    dessin.moveTo(a.x, a.y);
    dessin.lineTo(b.x, b.y);
    dessin.stroke();
  }

  /** Dessine tous les points et leurs liens. */
  function dessiner() {
    dessin.clearRect(0, 0, innerWidth, innerHeight);
    dessin.fillStyle = 'rgb(140 220 255 / 0.34)';
    points.forEach((point, i) => {
      points.slice(i + 1).forEach((autre) => relier(point, autre));
      dessin.beginPath();
      dessin.arc(point.x, point.y, 1.7, 0, Math.PI * 2);
      dessin.fill();
    });
  }

  /**
   * Adapte le dessin à la fenêtre. Les points sont recréés seulement si la largeur
   * change : sur téléphone, la barre d'adresse fait varier la hauteur sans cesse.
   */
  function redimensionner() {
    const densite = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * densite;
    canvas.height = innerHeight * densite;
    dessin.setTransform(densite, 0, 0, densite, 0, 0);
    if (innerWidth !== largeur) {
      largeur = innerWidth;
      const nombre = Math.min(POINTS_MAX, (innerWidth * innerHeight) / SURFACE_PAR_POINT);
      points = Array.from({ length: Math.round(nombre) }, creerPoint);
    }
    dessiner();
  }

  /** Redessine à chaque image, seulement si le fond est visible. */
  function boucler() {
    const estVisible = piste.getBoundingClientRect().bottom < innerHeight;
    if (estVisible && !document.hidden) {
      deplacer();
      dessiner();
    }
    requestAnimationFrame(boucler);
  }

  addEventListener('resize', redimensionner);
  redimensionner();
  if (!calme) boucler();
}
