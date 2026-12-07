// Menu mobile
const toggle = document.querySelector('.nav__toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
});
menu.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// Apparition au défilement
const revealed = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    }),
    { threshold: 0.15 }
  );
  revealed.forEach((el) => io.observe(el));
} else {
  revealed.forEach((el) => el.classList.add('visible'));
}

// Horloge GMT et session de marché en cours
const clock = document.getElementById('clock');
function session(h) {
  if (h >= 13 && h < 17) return 'New York';
  if (h >= 8 && h < 11) return 'Londres';
  if (h >= 22 || h < 7) return 'Asie';
  return 'hors session';
}
function tick() {
  const d = new Date();
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, '0');
  clock.textContent = `${String(h).padStart(2, '0')}:${m} GMT · ${session(h)}`;
}
tick();
setInterval(tick, 30000);

document.getElementById('year').textContent = new Date().getFullYear();
