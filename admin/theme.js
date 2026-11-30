/* Apply the admin's theme before first paint: the saved choice, or the system setting on a first visit. */
(function () {
  var t = null;
  try { t = localStorage.getItem('edv-admin-theme'); } catch (e) {}
  var dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
