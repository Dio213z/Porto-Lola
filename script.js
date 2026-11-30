const $ = selector => document.querySelector(selector);
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('lola.' + key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('lola.' + key, JSON.stringify(value)); } catch {}
}
let language = read('language', 'id') === 'en' ? 'en' : 'id';
let dark = read('dark', false);
const tr = (id, en) => language === 'id' ? id : en;
const labels = [...document.querySelectorAll('[data-en]')];
labels.forEach(el => el.dataset.id = el.textContent);
function update() {
  document.documentElement.lang = language;
  document.documentElement.classList.toggle('dark', dark);
  document.title = 'Lola Nadira Syafah · ' + tr('Portofolio','Portfolio');
  labels.forEach(el => el.textContent = el.dataset[language]);
  document.querySelectorAll('[data-lang]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === language)));
  $('#theme').setAttribute('aria-label', tr('Tema gelap','Dark theme'));
  $('#theme').setAttribute('aria-pressed', String(dark));
  $('#close').setAttribute('aria-label', tr('Tutup','Close'));
}
document.querySelectorAll('[data-lang]').forEach(btn => btn.onclick = () => {
  language = btn.dataset.lang; save('language',language); update();
});
$('#theme').onclick = () => { dark = !dark; save('dark',dark); update(); };
update();

const content = $('#content');
const dialog = $('dialog');
$('#close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog && !inside(event,dialog)) dialog.close(); };
function inside(event, el) {
  const r = el.getBoundingClientRect();
  return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
}
document.querySelectorAll('[data-open]').forEach(btn => btn.onclick = () => {
  content.replaceChildren();
  $('#dialog-title').textContent = btn.querySelector('strong').textContent;
  const img = btn.querySelector('img');
  dialog.classList.toggle('certificate', Boolean(img));
  if (img) {
    const link = document.createElement('a');
    link.href = img.getAttribute('src'); link.download = link.href.split('/').pop();
    link.textContent = tr('Unduh sertifikat','Download certificate');
    content.append(img.cloneNode(),link);
  } else {
    ({calc: calculator, schedule, todo})[btn.dataset.open]();
  }
  dialog.showModal();
});

function calculator() {
  const screen = document.createElement('output');
  screen.className = 'screen'; screen.textContent = '0';
  const keys = document.createElement('div'); keys.className = 'keys';
  content.append(screen,keys);
  let expression = '', finished = false;
  function evaluate(input) {
    const tokens = input.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[+−×÷]/gi) || [];
    if (tokens.join('') !== input) return NaN;
    let i = 0;
    function number() {
      const sign = tokens[i] === '−' ? (i++, -1) : 1;
      return sign * Number(tokens[i++]);
    }
    function term() {
      let result = number();
      while (['×','÷'].includes(tokens[i])) {
        const op = tokens[i++], next = number();
        result = op === '×' ? result * next : result / next;
      }
      return result;
    }
    let result = term();
    while (['+','−'].includes(tokens[i])) {
      const op = tokens[i++], next = term();
      result += op === '+' ? next : -next;
    }
    return i === tokens.length ? result : NaN;
  }
  for (const key of ['C','⌫','÷','×','7','8','9','−','4','5','6','+','1','2','3','=','0','.']) {
    const btn = document.createElement('button'); btn.textContent = key;
    keys.append(btn);
    btn.onclick = () => {
      if (key === '=') {
        const result = evaluate(expression);
        expression = Number.isFinite(result) ? String(Number(result.toPrecision(12))).replace(/^-/,'−') : '';
        screen.textContent = expression || tr('Operasi tidak valid','Invalid operation');
        finished = true; return;
      }
      if (key === 'C') expression = '';
      else if (key === '⌫') expression = expression.slice(0,-1);
      else { if (finished && /[\d.]/.test(key)) expression = ''; expression += key; }
      finished = false; screen.textContent = expression || '0';
    };
  }
}
function schedule() {
  const rows = [
    ['Senin','Monday','Struktur HTML','HTML structure'],
    ['Selasa','Tuesday','Tata letak CSS','CSS layouts'],
    ['Rabu','Wednesday','Dasar JavaScript','JavaScript basics'],
    ['Kamis','Thursday','Latihan proyek mini','Mini project practice'],
    ['Jumat','Friday','Uji dan perbaiki aplikasi','Test and refine an app']
  ];
  const table = document.createElement('table');
  table.innerHTML = '<caption>' + tr('Contoh jadwal mingguan','Sample weekly schedule') + '</caption><thead><tr><th>' + tr('Hari','Day') + '</th><th>' + tr('Materi','Topic') + '</th></tr></thead>';
  const body = table.createTBody();
  rows.forEach(([id,en,topic,english]) => {
    const row = body.insertRow();
    row.insertCell().textContent = tr(id,en);
    row.insertCell().textContent = tr(topic,english);
  });
  content.append(table);
}
let tasks = read('tasks',[]);
function todo() {
  const form = document.createElement('form');
  const field = document.createElement('input'); field.required = true;
  field.placeholder = tr('Tugas baru','New task'); field.setAttribute('aria-label',field.placeholder);
  const add = document.createElement('button'); add.textContent = tr('Tambah','Add');
  const list = document.createElement('ul');
  form.append(field,add); content.append(form,list);
  function render() {
    list.replaceChildren();
    tasks.forEach((task,index) => {
      const item = document.createElement('li'), label = document.createElement('label');
      const check = document.createElement('input'); check.type = 'checkbox'; check.checked = task.done;
      const name = document.createElement('span'); name.textContent = task.text;
      const remove = document.createElement('button'); remove.textContent = tr('Hapus','Delete');
      check.onchange = () => { task.done = check.checked; save('tasks',tasks); };
      remove.onclick = () => { tasks.splice(index,1); save('tasks',tasks); render(); };
      label.append(check,name); item.append(label,remove); list.append(item);
    });
  }
  form.onsubmit = e => {
    e.preventDefault();
    if (!field.value.trim()) return;
    tasks.push({text:field.value.trim(),done:false}); save('tasks',tasks); field.value = ''; render(); field.focus();
  };
  render();
}
