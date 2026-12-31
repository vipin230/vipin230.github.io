// Recover older cached homepages whose retired controls require the previous script.
if (document.getElementById('packets') && !location.search.includes('portfolio=3')) {
  location.replace('index.html?portfolio=3' + location.hash);
}
const el = id => document.getElementById(id);
const theme = el('theme');
function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.textContent = value === 'dark' ? '☀' : '☾';
  theme.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' mode');
}
let initial = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try { initial = localStorage.getItem('theme') || initial; } catch {}
applyTheme(initial);
theme.hidden = false;
theme.onclick = () => {
  const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(value);
  try { localStorage.setItem('theme', value); } catch {}
};

function revealRole() {
  const role = el(location.hash.slice(1));
  if (role && role.tagName === 'DETAILS') role.open = true;
}
window.addEventListener('hashchange', revealRole);
revealRole();
