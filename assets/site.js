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
if (el('curve')) {
  const controls = ['a','w','s'].map(el);
  function render() {
    const [rate,workers,speed] = controls.map(input => {
      el(input.id+'Val').textContent = input.value;
      return Number(input.value);
    });
    const capacity = workers * speed;
    const net = capacity - rate;
    const series = Array.from({length:61}, (_,i) => Math.max(0,600-i*net));
    const peak = Math.max(...series);
    el('curve').setAttribute('points',series.map((n,i) => [5+i*290/60,76-70*n/peak].join(',')).join(' '));
    el('capacity').textContent = capacity;
    el('backlog').textContent = series[60].toLocaleString('en-US');
    el('status').textContent = net > 0 ? 'Backlog clears in '+ Math.ceil(600/net)+' seconds at this rate.' :
      net === 0 ? 'The initial 600 jobs remain queued.' : 'Backlog grows by '+(-net)+' jobs per second.';
  }
  controls.forEach(i => i.oninput=render);
  el('reset').onclick=()=>{controls.forEach(i=>i.value=i.defaultValue);render();};
  render();
}
