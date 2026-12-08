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
  const viewport = bandeau.querySelector('.annonces');
  const track = viewport.querySelector('.annonces-ruban');
  const series = track.firstElementChild;
  const pause = bandeau.querySelector('.bandeau-pause');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copy = series.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
  // Keep the visual copy clickable without adding a second keyboard tab order.
  copy.addEventListener('mousedown', event => event.preventDefault());

  function setSpeed() {
    // Readable, constant speed even when an announcement changes length.
    track.style.setProperty('--duree', (series.offsetWidth / 38) + 's');
  }

  function syncMotion() {
    const running = !motion.matches && series.children.length > 1;
    if (running) track.append(copy);
    else copy.remove();
    bandeau.toggleAttribute('data-motion', running);
    pause.hidden = !running;
    setSpeed();
  }

  pause.addEventListener('click', () => {
    const paused = bandeau.toggleAttribute('data-pause');
    pause.setAttribute('aria-pressed', String(paused));
    pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  });
  // Tab navigation uses the static, scrollable set of links, in reading order.
  viewport.addEventListener('focusin', event => {
    if (event.target.matches('a:focus-visible')) {
      event.target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
  });
  viewport.addEventListener('focusout', event => {
    if (bandeau.hasAttribute('data-motion') && !viewport.contains(event.relatedTarget)) viewport.scrollLeft = 0;
  });
  new ResizeObserver(setSpeed).observe(series);
  motion.addEventListener('change', syncMotion);
  syncMotion();
}
