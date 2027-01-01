(() => {
  'use strict';
  const key = 'azumakagami-design';
  const control = document.createElement('label');
  control.className = 'theme-switch';
  const selector = document.createElement('select');
  selector.setAttribute('aria-label', '表示色');
  selector.add(new Option('白黒', 'monochrome'));
  selector.add(new Option('和紙', 'traditional'));
  control.append(selector);
  document.querySelector('.hamburger')?.before(control);
  const setTheme = theme => {
    selector.value = theme === 'traditional' ? 'traditional' : 'monochrome';
    document.documentElement.dataset.theme = selector.value;
  };
  setTheme(document.documentElement.dataset.theme);
  selector.addEventListener('change', () => {
    setTheme(selector.value);
    try { localStorage.setItem(key, selector.value); } catch { /* nonpersistent */ }
  });
  addEventListener('storage', event => { if (event.key === key) setTheme(event.newValue); });
})();
