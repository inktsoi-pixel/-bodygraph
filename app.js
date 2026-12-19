import { resolveBirthPlace, localBirthToUtc, calculateFromUtc } from './engine/birth-calculation.js?v=0.3.5';

const form = document.querySelector('#birth-form');
const notice = document.querySelector('#notice');
const centerDescriptions = {
  'Голова': 'Вопросы, вдохновение и ментальное давление.', 'Аджна': 'Концепции, убеждения и способы осмысления.',
  'Горло': 'Выражение и проявление.', 'G-центр': 'Идентичность, направление и любовь в символике системы.',
  'Эго': 'Воля, обещания и материальная ценность.', 'Солнечное сплетение': 'Эмоции и эмоциональные волны.',
  'Сакрал': 'Жизненная энергия и отклик.', 'Селезёнка': 'Инстинкт и ощущение безопасности.', 'Корень': 'Давление, стресс и импульс двигаться.'
};

document.querySelectorAll('[data-center]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-center]').forEach(item => item.setAttribute('aria-pressed','false'));
  button.setAttribute('aria-pressed','true');
  const name = button.dataset.center;
  document.querySelector('#center-info').innerHTML = `<span class="info-kicker">ЦЕНТР · ОБЗОР</span><strong>${name}</strong><p>${centerDescriptions[name] || ''}</p>`;
}));
document.querySelectorAll('[data-principle]').forEach(button => button.addEventListener('click', () => {
  const [title,description] = button.dataset.principle.split('|');
  const panel = document.querySelector('#principle-detail'); panel.innerHTML = `<strong>${title}</strong>${description}`; panel.hidden=false;
}));

function renderResult(result, place) {
  let section = document.querySelector('#calculation-result');
  if (!section) { section=document.createElement('section'); section.id='calculation-result'; section.className='birth-card result-card'; document.querySelector('#birth').after(section); }
  const c=result.chart;
  const names={Head:'Голова',Ajna:'Аджна',Throat:'Горло',G:'G-центр',Heart:'Эго',Spleen:'Селезёнка',SolarPlexus:'Солнечное сплетение',Sacral:'Сакрал',Root:'Корень'};
  const gates = [...new Set(result.activations.map(a=>a.gate))].sort((a,b)=>a-b);
  section.innerHTML = `<div class="section-kicker">02 / РАСЧЁТНАЯ КАРТА · ПРЕДВАРИТЕЛЬНАЯ ВЕРСИЯ</div><h2>Результат расчёта</h2>
    <p class="muted">${escapeHtml(place.name)} · ${escapeHtml(place.timeZone)}</p>
    <div class="result-summary"><div><small>Тип</small><strong>${c.type}</strong></div><div><small>Профиль</small><strong>${c.profile || '—'}</strong></div><div><small>Авторитет</small><strong>${c.authority}</strong></div><div><small>Определённость</small><strong>${c.definition}</strong></div></div>
    <h3>Определённые центры</h3><p>${c.definedCenters.length ? c.definedCenters.map(x=>names[x]).join(', ') : 'Нет'}</p>
    <h3>Каналы</h3><p>${c.channels.length ? c.channels.map(x=>x.gates.join('–')).join(', ') : 'Полных каналов не обнаружено'}</p>
    <h3>Активированные ворота</h3><p>${gates.join(', ')}</p>
    <details><summary>Показать 26 активаций планет</summary><div class="activation-grid">${result.activations.map(a=>`<div><b>${a.chart==='personality'?'Личность':'Дизайн'} · ${a.planet}</b><span>Ворота ${a.gate}, линия ${a.line}</span><small>${a.longitude.toFixed(5)}°</small></div>`).join('')}</div></details>
    <p class="notice">Метод: ${escapeHtml(result.method)}. Design Moment: ${result.designUtc.toISOString()}. Расчётная ошибка солнечной долготы: ${result.designErrorDegrees.toExponential(2)}°. Это экспериментальная реализация: тип, авторитет и топология требуют независимой сверки с эталонными картами. Human Design не является научно подтверждённой диагностикой или прогнозом.</p>`;
  section.scrollIntoView({behavior:'smooth',block:'start'});
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

form.addEventListener('submit', async event => {
  event.preventDefault();
  const date=document.querySelector('#date').value, time=document.querySelector('#time').value, city=document.querySelector('#place').value.trim();
  if (!date || !time || !city) { notice.textContent='Заполни дату, время и город рождения.'; return; }
  const submit=form.querySelector('button[type="submit"]'); submit.disabled=true; submit.textContent='Рассчитываем…'; notice.textContent='Находим координаты, определяем часовой пояс и рассчитываем положения планет…';
  document.querySelector('#calculation-result')?.remove();
  try {
    const place=await resolveBirthPlace(city);
    const birthUtc=localBirthToUtc(date,time,place.timeZone);
    const result=calculateFromUtc(birthUtc);
    renderResult(result,place);
    notice.textContent=`Расчёт выполнен. Местное время переведено в UTC: ${birthUtc.toISOString()}.`;
  } catch(error) { console.error(error); notice.textContent=`Не удалось выполнить расчёт: ${error.message}`; }
  finally { submit.disabled=false; submit.innerHTML='Продолжить <span>→</span>'; }
});
