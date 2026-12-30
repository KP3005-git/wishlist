// Run synchronously before the stylesheet so the first paint uses local time.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name="theme-color"]');

  function update() {
    const hour = new Date().getHours();
    const night = system.matches || hour >= 19 || hour < 7;
    document.documentElement.dataset.theme = night ? 'night' : 'day';
    meta.content = night ? '#000000' : '#ffffff';
  }

  update();
  system.addEventListener('change', update);
  setInterval(update, 3 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) update();
  });
})();
