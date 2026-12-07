// JavaScript : le comportement. Trois choses : cellules animées, menu mobile, formulaire.

// ---------- 1) Les cellules vivantes (canvas = une zone de dessin) ----------
const canvas = document.getElementById("cellules");
const dessin = canvas.getContext("2d");
let cellules = [];
const souris = { x: -999, y: -999 };

function creerCellules() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  // Le nombre de cellules dépend de la taille de l'écran
  const nombre = Math.min(60, Math.floor(canvas.width * canvas.height / 22000));
  cellules = [];
  for (let i = 0; i < nombre; i++) {
    cellules.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,        // vitesse horizontale
      vy: (Math.random() - 0.5) * 0.4,        // vitesse verticale
      r: 5 + Math.random() * 14,              // rayon
      couleur: Math.random() < 0.35 ? "#e3f646" : "#2f6bff"
    });
  }
}

function animer() {
  dessin.clearRect(0, 0, canvas.width, canvas.height);
  for (const c of cellules) {
    // Déplacement
    c.x += c.vx; c.y += c.vy;
    // Rebond sur les bords
    if (c.x < 0 || c.x > canvas.width) c.vx *= -1;
    if (c.y < 0 || c.y > canvas.height) c.vy *= -1;
    // La souris repousse doucement les cellules proches
    const dx = c.x - souris.x, dy = c.y - souris.y;
    if (Math.hypot(dx, dy) < 120) { c.x += dx * 0.02; c.y += dy * 0.02; }
  }
  // Filaments entre cellules voisines (comme un réseau de neurones ou un mycélium)
  for (let i = 0; i < cellules.length; i++) {
    for (let j = i + 1; j < cellules.length; j++) {
      const d = Math.hypot(cellules[i].x - cellules[j].x, cellules[i].y - cellules[j].y);
      if (d < 140) {
        dessin.strokeStyle = `rgba(140,192,255,${0.35 * (1 - d / 140)})`;
        dessin.beginPath();
        dessin.moveTo(cellules[i].x, cellules[i].y);
        dessin.lineTo(cellules[j].x, cellules[j].y);
        dessin.stroke();
      }
    }
  }
  // Chaque cellule : une membrane (cercle) et un noyau (petit point)
  for (const c of cellules) {
    dessin.strokeStyle = c.couleur; dessin.lineWidth = 2;
    dessin.beginPath(); dessin.arc(c.x, c.y, c.r, 0, Math.PI * 2); dessin.stroke();
    dessin.fillStyle = c.couleur;
    dessin.beginPath(); dessin.arc(c.x + c.r * 0.25, c.y - c.r * 0.2, c.r * 0.3, 0, Math.PI * 2); dessin.fill();
  }
  requestAnimationFrame(animer);   // relance l'animation à chaque image
}

creerCellules();
window.addEventListener("resize", creerCellules);
canvas.parentElement.addEventListener("mousemove", function (e) {
  const zone = canvas.getBoundingClientRect();
  souris.x = e.clientX - zone.left; souris.y = e.clientY - zone.top;
});
// Si la personne a demandé moins d'animations dans son système : on dessine une seule image fixe
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  cellules.forEach(c => { c.vx = 0; c.vy = 0; });
}
animer();

// ---------- 2) Menu sur téléphone ----------
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", function () {
  const ouvert = menu.classList.toggle("ouvert");   // ajoute/retire la classe "ouvert"
  burger.setAttribute("aria-expanded", ouvert);
});
menu.addEventListener("click", () => menu.classList.remove("ouvert"));

// ---------- 3) Vérification du formulaire ----------
const formulaire = document.getElementById("formulaire");
const retour = document.getElementById("retour");

formulaire.addEventListener("submit", function (e) {
  e.preventDefault();   // empêche l'envoi automatique : on vérifie d'abord
  let ok = true;
  for (const champ of [formulaire.nom, formulaire.email, formulaire.msg]) {
    const vide = champ.value.trim() === "";
    champ.classList.toggle("erreur", vide);
    if (vide) ok = false;
  }
  if (ok && !formulaire.email.value.includes("@")) {
    formulaire.email.classList.add("erreur"); ok = false;
  }
  retour.textContent = ok
    ? "Merci, ton message est prêt à être envoyé !"
    : "Complète les champs en rouge (nom, email valide, message).";
  // NOTE : pour VRAIMENT recevoir les messages, il faudra relier ce formulaire
  // à un service gratuit comme Formspree ou Netlify Forms.
});