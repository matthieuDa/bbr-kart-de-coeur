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
