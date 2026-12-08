const rail = document.getElementById('vues');
if (rail) {
  const controls = document.querySelector('.track-nav');
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const cards = [...rail.querySelectorAll('a')];
    const current = cards.reduce((best, item, i) => {
      const distance = Math.abs(item.getBoundingClientRect().left - rail.getBoundingClientRect().left);
      return distance < best.distance ? {i, distance} : best;
    }, {i: 0, distance: Infinity}).i;
    let next = current + Number(button.dataset.dir);
    if (Number(button.dataset.dir) > 0 && rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 3) next = 0;
    if (next < 0) next = cards.length - 1;
    const item = cards[next % cards.length];
    rail.scrollTo({left:rail.scrollLeft + item.getBoundingClientRect().left - rail.getBoundingClientRect().left,behavior:'instant'});
  });
}
const printButton = document.querySelector('button.print');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
const mobileMenu = document.querySelector('.menu');
if (mobileMenu) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
  });
}

const bandeau = document.querySelector('.bandeau');
if (bandeau) {
  const annonces = [...bandeau.querySelectorAll('.annonce')];
  const controls = bandeau.querySelector('.bandeau-controls');
  const pause = controls.querySelector('.bandeau-pause');
  const status = bandeau.querySelector('[role="status"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let exiting;
  let paused = false;
  let interval;

  function showNext(manual) {
    exiting?.removeAttribute('data-exiting');
    const previous = annonces[active];
    active = (active + 1) % annonces.length;
    const annonce = annonces[active];
    previous.removeAttribute('data-visible');
    if (!motion.matches) {
      previous.setAttribute('data-exiting', '');
      previous.inert = true;
      exiting = previous;
    }
    annonce.inert = false;
    annonce.setAttribute('data-visible', '');
    if (manual) status.textContent = `Annonce ${active + 1} sur ${annonces.length}. ${annonce.querySelector('span').textContent}`;
  }

  function syncTimer() {
    window.clearInterval(interval);
    pause.hidden = motion.matches;
    if (paused || motion.matches || document.hidden || bandeau.matches(':hover') || bandeau.contains(document.activeElement)) return;
    interval = window.setInterval(() => showNext(false), 6500);
  }

  if (annonces.length > 1) {
    controls.hidden = false;
    bandeau.dataset.enhanced = '';
    bandeau.addEventListener('animationend', event => {
      if (event.animationName === 'sortie-bandeau') event.target.removeAttribute('data-exiting');
    });
    controls.querySelector('.bandeau-next').addEventListener('click', () => showNext(true));
    pause.addEventListener('click', () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
      pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
      syncTimer();
    });
    bandeau.addEventListener('pointerenter', syncTimer);
    bandeau.addEventListener('pointerleave', syncTimer);
    bandeau.addEventListener('focusin', syncTimer);
    bandeau.addEventListener('focusout', () => window.setTimeout(syncTimer, 0));
    document.addEventListener('visibilitychange', syncTimer);
    motion.addEventListener('change', syncTimer);
    syncTimer();
  }
}
