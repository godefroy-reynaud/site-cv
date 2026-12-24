/**
 * @file Assemble les objets de la scène et calcule chaque image à partir de t
 * (voir scenario.js) et du temps écoulé.
 */
import * as THREE from 'three';
import { creerAimant } from './aimant.js';
import { creerRafale } from './avion/rafale.js';
import { creerCiel } from './objets/ciel.js';
import { creerPiste } from './objets/piste.js';
import { creerReflet } from './objets/reflet.js';
import { creerReseau } from './objets/reseau.js';
import { creerSillage } from './objets/sillage.js';
import { creerVerrouillage } from './objets/verrouillage.js';
import { adoucir, borner, melanger } from './outils/maths.js';
import { creerPostTraitement } from './post-traitement.js';
import {
  ARRIVEE,
  CAMERA,
  CHAMP_CAMERA,
  HAUTEUR_AU_SOL,
  TRAJET_ETROIT,
  TRAJET_LARGE,
  VOL,
} from './scenario.js';
import { creerUniformesPartages } from './uniformes.js';

/** L'arrivée se joue loin au-dessus de la piste, dans un ciel vide. */
const ALTITUDE_ARRIVEE = 2000;

/** Largeur sous laquelle la traînée devient verticale, en pixels. */
const LARGEUR_COMPACTE = 1000;

/**
 * Crée la scène dans un canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options]
 * @param {boolean} [options.calme] vrai si le visiteur a demandé moins d'animations
 * @returns {object} les commandes de la scène, décrites plus bas
 */
export function creerScene(canvas, { calme = false } = {}) {
  const rendu = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
  });
  rendu.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CHAMP_CAMERA, 1, 0.3, 6000);
  const partage = creerUniformesPartages();

  // --- Objets ---------------------------------------------------------------
  const rafale = creerRafale(partage);
  const reflet = creerReflet(rafale);
  const reseau = creerReseau(rafale, partage);
  const verrouillage = creerVerrouillage(partage);
  const ciel = creerCiel(partage);
  const piste = creerPiste(partage);
  const sillage = creerSillage(partage);
  const aimant = creerAimant(reseau);

  const avion = new THREE.Group();
  avion.add(rafale.groupe, reseau.groupe, verrouillage.groupe);
  scene.add(avion, reflet.miroir, ciel.groupe, piste.groupe, sillage.groupe);
  const image = creerPostTraitement(rendu, scene, camera, partage);

  // --- État -----------------------------------------------------------------
  let trajet; // courbe suivie à l'arrivée
  let aspect = 1;
  let etroit = false;
  let qualite = 1;
  let derniereTaille = '';
  const regard = { x: 0, y: 0, cibleX: 0, cibleY: 0 }; // la caméra suit un peu la souris

  // objets réutilisés à chaque image, pour ne pas solliciter la mémoire
  const pointVise = new THREE.Vector3();
  const rotation = new THREE.Matrix4();
  const [droite, haut, avant] = Array.from({ length: 3 }, () => new THREE.Vector3());

  // --- Mise en place de chaque image ------------------------------------------

  /** Transforme le réseau en avion et règle les intensités lumineuses. */
  function animerFormation(t) {
    partage.uMorph.value = adoucir(0.85, 3.2, t) * 0.35 + borner((t - 0.85) / 2.35) * 0.65;
    partage.uForme.value = borner((t - 2.45) / 1.05);
    rafale.groupe.visible = t > 2.4;

    // très présent au début, le réseau devient discret sur la peau de l'avion
    const envol = adoucir(5.8, 6.4, t);
    reseau.groupe.visible = t < ARRIVEE;
    reseau.connexions.visible = t < 3.4;
    reseau.connexions.material.uniforms.uAlpha.value = 0.55 * (1 - adoucir(2.3, 3.4, t));
    reseau.peau.material.uniforms.uAlpha.value = 0.42 * adoucir(2.8, 3.6, t) * (1 - 0.6 * envol);
    reseau.points.material.uniforms.uAlpha.value = 1 - 0.55 * adoucir(3.2, 4.2, t) - 0.3 * envol;
    image.reglerHalo(melanger(0.17, 0.3, adoucir(2, 3, t)));
  }

  /** Place l'avion et la caméra, du réseau de neurones jusqu'au décollage. */
  function animerVol(t, temps) {
    const [distance, hauteur, cabre, roulis] = VOL(t);
    const flottement = calme ? 0 : 1 - adoucir(5.6, 6.2, t);
    avion.position.set(0, hauteur + Math.sin(temps * 0.6) * 0.18 * flottement, distance);
    avion.rotation.set(-cabre, 0, roulis);

    const [x, y, z, viseX, viseY, viseZ] = CAMERA(t);
    // sur écran étroit, on recule pour garder l'avion entier
    const reculMax = Math.max(1, Math.pow(1.55 / aspect, 0.8));
    const recul = 1 + (reculMax - 1) * adoucir(0.8, 2.2, t);
    camera.position.set(x * recul, y > 0 ? y * recul : y, z * recul).add(avion.position);
    camera.position.x += regard.x * 1.6;
    camera.position.y += regard.y * 0.8;
    if (!calme) {
      // vibration au sol, réacteurs à pleine puissance
      const vibration = adoucir(6.25, 6.7, t) * (1 - adoucir(7.5, 7.9, t)) * 0.028;
      camera.position.x += Math.sin(temps * 61) * vibration;
      camera.position.y += Math.sin(temps * 73 + 1) * vibration;
    }
    if (t > 5.8) camera.position.y = Math.max(camera.position.y, 0.55);
    camera.up.set(0, 1, 0);
    camera.lookAt(pointVise.set(viseX, viseY, viseZ).add(avion.position));

    // on décale l'avion pour laisser la place au texte :
    // vers la droite, ou vers le haut sur téléphone
    const decalage = adoucir(1.6, 2.4, t) * (1 - adoucir(5.4, 5.9, t));
    const { clientWidth: largeur, clientHeight: hauteurEcran } = canvas;
    camera.setViewOffset(
      largeur,
      hauteurEcran,
      etroit ? 0 : -0.13 * largeur * decalage,
      (etroit ? 0.12 : 0.03) * hauteurEcran * decalage,
      largeur,
      hauteurEcran,
    );
  }

  /** Fait suivre à l'avion la courbe du parcours. */
  function animerArrivee(t, temps) {
    camera.clearViewOffset();
    // vite au début, puis de plus en plus lentement
    const progression = 1 - Math.pow(1 - borner((t - 8.5) / 1.2), 2.1);
    const u = melanger(0.02, 1, progression);
    sillage.uTete.value = u - 0.012;
    trajet.getPoint(u, avion.position);

    // l'avion pointe dans le sens du trajet et montre peu à peu son dos
    trajet.getTangent(u, avant);
    haut.set(-0.25, 0.75, melanger(0.35, 1.1, adoucir(0.3, 1, u)));
    haut.addScaledVector(avant, -avant.dot(haut)).normalize();
    droite.crossVectors(haut, avant).normalize();
    haut.crossVectors(avant, droite);
    avion.quaternion.setFromRotationMatrix(rotation.makeBasis(droite, haut, avant));
    if (!calme) avion.position.y += Math.sin(temps * 0.8) * 0.12;

    camera.position.set(0, ALTITUDE_ARRIVEE, 0);
    camera.up.set(0, 1, 0);
    camera.lookAt(regard.x * -0.6, ALTITUDE_ARRIVEE + regard.y * -0.4, -40);
  }

  /** Sort puis rentre le train, et fait apparaître la piste et le reflet. */
  function animerDecor(t) {
    const sorti = adoucir(5.6, 6.1, t);
    const rentre = adoucir(7.62, 7.9, t);
    for (const train of [rafale.train, reflet.train]) {
      train.visible = t > 5.6 && rentre < 1;
      train.position.y = (1 - sorti + rentre) * 1.1;
    }

    const presence = adoucir(5.5, 6.1, t) * (1 - adoucir(8.2, 8.42, t));
    piste.groupe.visible = presence > 0.001;
    piste.uniformes.uAlpha.value = presence;
    piste.uniformes.uAllume.value = adoucir(5.75, 6.75, t);
    piste.uniformes.uAvion.value.copy(avion.position);
    piste.horizon.position.set(camera.position.x, 0, camera.position.z);
    ciel.dome.material.uniforms.uSol.value = presence;
    ciel.groupe.position.copy(camera.position);

    reflet.miroir.visible = presence > 0.5 && avion.position.y < 40;
    reflet.support.position.copy(avion.position);
    reflet.support.quaternion.copy(avion.quaternion);
  }

  // --- Taille de l'écran --------------------------------------------------------

  /** Convertit le trajet d'arrivée, défini à l'écran, en courbe dans la scène. */
  function tracerTrajet(points) {
    const demiChamp = Math.tan((CHAMP_CAMERA * Math.PI) / 360);
    const versScene = ([x, y, distance]) =>
      new THREE.Vector3(
        x * demiChamp * aspect * distance,
        ALTITUDE_ARRIVEE + y * demiChamp * distance,
        -distance,
      );
    trajet = new THREE.CatmullRomCurve3(points.map(versScene), false, 'centripetal');
    sillage.tracer(trajet);
  }

  /** Adapte l'image à la fenêtre. */
  function redimensionner() {
    const { clientWidth: largeur, clientHeight: hauteur } = canvas;
    if (!largeur || !hauteur) return; // scène cachée pendant la lecture d'un projet
    // sur téléphone, la barre d'adresse signale un changement de taille sans effet ici
    const taille = [largeur, hauteur, window.devicePixelRatio, qualite].join();
    if (taille === derniereTaille) return;
    derniereTaille = taille;
    aspect = largeur / hauteur;
    etroit = aspect < 0.85;
    const compact = etroit || largeur < LARGEUR_COMPACTE;
    document.documentElement.classList.toggle('compact', compact);

    // les téléphones ont des écrans très denses : on y monte jusqu'à 3 pour rester net
    const densiteMax = Math.min(largeur, hauteur) < 600 ? 3 : 2;
    const densite = Math.min(window.devicePixelRatio || 1, densiteMax) * qualite;
    rendu.setPixelRatio(densite);
    rendu.setSize(largeur, hauteur, false);
    image.redimensionner(largeur, hauteur, densite);
    partage.uEcran.value.set(largeur * densite, hauteur * densite);
    partage.uPixel.value = densite;

    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    tracerTrajet(compact ? TRAJET_ETROIT : TRAJET_LARGE);
  }

  // --- Commandes ------------------------------------------------------------------
  return {
    /** À appeler quand la taille de la fenêtre change. */
    redimensionner,

    /**
     * Calcule et affiche une image.
     * @param {number} t avancement dans le scénario, de 0 à 10
     * @param {number} temps en secondes
     */
    dessiner(t, temps) {
      const arrivee = t >= ARRIVEE;
      regard.x += (regard.cibleX - regard.x) * 0.04;
      regard.y += (regard.cibleY - regard.y) * 0.04;
      partage.uTime.value = temps;
      partage.uFeu.value = arrivee ? 0.55 : adoucir(6.25, 6.7, t);
      sillage.groupe.visible = arrivee;

      animerFormation(t);
      if (arrivee) animerArrivee(t, temps);
      else animerVol(t, temps);
      animerDecor(t);
      camera.updateMatrixWorld();
      aimant.animer(temps, 1 - adoucir(0.5, 0.9, t), camera);
      verrouillage.animer(t, camera, temps);
      image.dessiner();
    },

    /** Suit la souris. Coordonnées de -1 à 1, y vers le haut. */
    suivreSouris(x, y) {
      aimant.deplacer(x, y);
      if (!calme) Object.assign(regard, { cibleX: x, cibleY: y });
    },

    /** La souris a quitté la page. */
    oublierSouris() {
      aimant.relacher();
    },

    /** Attrape le neurone proche de la souris. Renvoie faux s'il n'y en a pas. */
    saisirNeurone: aimant.saisir,

    /** Lâche le neurone attrapé, qui revient à sa place. */
    lacherNeurone: aimant.lacher,

    /** @returns {'tenu' | 'proche' | null} neurone attrapé, ou à portée de clic */
    lirePrise: aimant.lirePrise,

    /**
     * Position à l'écran d'un point de la traînée.
     * @param {number} u place sur la traînée, de 0 à 1
     * @returns {[number, number]} en pixels
     */
    placerSurTrainee(u) {
      const point = trajet.getPoint(u).project(camera);
      return [
        (point.x * 0.5 + 0.5) * canvas.clientWidth,
        (-point.y * 0.5 + 0.5) * canvas.clientHeight,
      ];
    },

    /** @returns {number} place de l'avion sur la traînée, de 0 à 1 */
    lireAvancement: () => sillage.uTete.value,

    /**
     * @param {number} t
     * @returns {number} distance parcourue sur la piste autour de t
     */
    lireVitesse(t) {
      const depart = VOL(t - 0.02)[0];
      const arrivee = VOL(t + 0.02)[0];
      return Math.max(0, arrivee - depart);
    },

    /** @returns {number} hauteur au-dessus de la piste, en mètres */
    lireAltitude: () => Math.max(0, avion.position.y - HAUTEUR_AU_SOL),

    /** Baisse un peu la définition, si l'ordinateur du visiteur peine. */
    reduireQualite() {
      if (qualite <= 0.7) return;
      qualite *= 0.88;
      redimensionner();
    },
  };
}
