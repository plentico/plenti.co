const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) document.documentElement.classList.add('motion-ready');
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

if (!reducedMotion) {
  const hero = document.querySelector('[data-hero]');
  const perry = hero?.querySelector('[data-float]');
  const heroTitle = hero?.querySelector('h1');
  const eyes = document.querySelector('[data-eyes] .eye-dots');

  if (hero && perry) {
    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      perry.style.translate = `${x * 20}px ${y * 14}px`;
      if (heroTitle) heroTitle.style.translate = `${x * -7}px ${y * -4}px`;
      if (eyes) eyes.style.transform = `translate(${x * 14}px, ${y * 10}px)`;
    });
    hero.addEventListener('pointerleave', () => {
      perry.style.translate = '';
      if (heroTitle) heroTitle.style.translate = '';
      if (eyes) eyes.style.transform = '';
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .1, rootMargin: '0px 0px -40px' });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

  const scene = document.querySelector('[data-scene]');
  const process = document.querySelector('[data-process]');
  const drifters = [...document.querySelectorAll('[data-drift]')];
  let queued = false;

  const updateScrollScenes = () => {
    if (scene) {
      const bounds = scene.getBoundingClientRect();
      const distance = bounds.height - window.innerHeight;
      const progress = clamp(-bounds.top / Math.max(distance, 1));
      scene.style.setProperty('--scene-p', progress.toFixed(4));
    }
    if (process) {
      const bounds = process.getBoundingClientRect();
      const progress = clamp((window.innerHeight * .8 - bounds.top) / bounds.height);
      process.style.setProperty('--process-p', progress.toFixed(4));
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
      requestAnimationFrame(updateScrollScenes);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateScrollScenes();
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
