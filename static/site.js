const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) document.documentElement.classList.add('motion-ready');
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

if (!reducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .1, rootMargin: '0px 0px -40px' });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

  const process = document.querySelector('[data-process]');
  const drifters = [...document.querySelectorAll('[data-drift]')];
  const vesselStack = document.querySelector('[data-vessels]');
  const vessels = vesselStack ? [...vesselStack.querySelectorAll('.vase-art')] : [];
  const vesselNote = document.querySelector('[data-object-note]');
  const vesselFile = document.querySelector('.cms-file');
  const vesselStage = vesselStack ? vesselStack.closest('.scene-stage') : null;
  let vesselIndex = 0;
  let queued = false;

  const setVessel = (index) => {
    if (index === vesselIndex || !vessels[index]) return;
    vesselIndex = index;
    vessels.forEach((vessel, position) => vessel.classList.toggle('is-active', position === index));
    vesselNote.textContent = vessels[index].dataset.note;
    vesselFile.textContent = vessels[index].dataset.file;
    if (vesselStage) vesselStage.dataset.vesselIndex = String(index + 1);
  };
  if (vesselStage) vesselStage.dataset.vesselIndex = '1';

  // Motion follows normal scrolling; nothing is pinned or hijacked.
  const updateScrollMotion = () => {
    if (process) {
      const bounds = process.getBoundingClientRect();
      const progress = clamp((window.innerHeight * .8 - bounds.top) / bounds.height);
      process.style.setProperty('--process-p', progress.toFixed(4));
    }
    if (vesselStack) {
      const hero = vesselStack.closest('.hero');
      if (hero) {
        const bounds = hero.getBoundingClientRect();
        const progress = clamp(-bounds.top / Math.max(1, bounds.height * .62));
        setVessel(Math.min(vessels.length - 1, Math.floor(progress * vessels.length)));
      }
    }
    drifters.forEach((element) => {
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      const progress = (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height);
      element.style.translate = `0 ${((progress - .5) * Number(element.dataset.drift)).toFixed(1)}px`;
    });
    queued = false;
  };

  const requestUpdate = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateScrollMotion);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateScrollMotion();
}

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      const label = button.querySelector('b');
      button.classList.add('copied');
      label.textContent = 'COPIED';
      setTimeout(() => {
        button.classList.remove('copied');
        label.textContent = 'COPY';
      }, 1800);
    } catch (error) {
      const code = button.querySelector('code');
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.querySelector('b').textContent = 'SELECTED';
    }
  });
});
