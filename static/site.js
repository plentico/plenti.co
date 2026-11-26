const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) {
  const stage = document.querySelector('[data-perry-stage]');
  const perry = document.querySelector('[data-perry]');
  if (stage && perry) {
    stage.addEventListener('pointermove', (event) => {
      const bounds = stage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      perry.style.transform = `translate(-50%, -43%) translate3d(${x * 24}px, ${y * 18}px, 0) rotate(${x * 3 - 5}deg)`;
    });
    stage.addEventListener('pointerleave', () => { perry.style.transform = ''; });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(button.dataset.copy);
    const label = button.querySelector('b');
    label.textContent = 'COPIED!';
    setTimeout(() => { label.textContent = 'COPY'; }, 1800);
  });
});
