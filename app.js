import { resolveBirthPlace, localBirthToUtc, calculateFromUtc } from './engine/birth-calculation.js?v=0.3.20';
import { CHANNELS, CENTERS } from './engine/bodygraph-core.js?v=0.3.20';
import { CENTER_SHAPES, GATE_POINTS, fixedChannelPath } from './engine/bodygraph-layout.js?v=0.3.20';

const form = document.querySelector('#birth-form');
const notice = document.querySelector('#notice');
const timeInput = document.querySelector('#time');
const unknownTimeInput = document.querySelector('#unknown-time');
let rememberedTime = timeInput.value;
unknownTimeInput.addEventListener('change', () => {
  if (unknownTimeInput.checked) {
    if (timeInput.value) rememberedTime = timeInput.value;
    timeInput.value = '12:00';
    timeInput.disabled = true;
  } else {
    timeInput.disabled = false;
    timeInput.value = rememberedTime;
  }
  notice.textContent = unknownTimeInput.checked
    ? 'Время неизвестно: расчёт будет ориентировочным и использует условное местное время 12:00.'
    : 'Точное местное время важно для положения планет и некоторых параметров карты.';
});
const centerMeta = {
  Head: ['Теменной центр', ''], Ajna: ['Аджна', ''], Throat: ['Горловой центр', ''],
  G: ['G-центр', ''], Heart: ['Эго / Сердечный центр', ''], Spleen: ['Селезёночный центр', ''],
  SolarPlexus: ['Солнечное сплетение', ''], Sacral: ['Сакральный центр', ''], Root: ['Корневой центр', '']
};
const typeRu = {
  'Manifesting Generator': 'Манифестирующий Генератор', Generator: 'Генератор',
  Projector: 'Проектор', Manifestor: 'Манифестор', Reflector: 'Рефлектор',
  generator: 'Генератор', manifesting_generator: 'Манифестирующий Генератор',
  projector: 'Проектор', manifestor: 'Манифестор', reflector: 'Рефлектор'
};
const authorityRu = {
  Emotional: 'Эмоциональный', Sacral: 'Сакральный', Splenic: 'Селезёночный',
  Ego: 'Эго', 'Self-Projected': 'Самопроецируемый', 'Mental / Environmental': 'Ментальный / средовой', Lunar: 'Лунный',
  emotional: 'Эмоциональный', sacral: 'Сакральный', splenic: 'Селезёночный', ego: 'Эго',
  self_projected: 'Самопроецируемый', mental: 'Ментальный / средовой', lunar: 'Лунный'
};
const definitionRu = {
  'No Definition': 'Без определения', 'Single Definition': 'Единое определение',
  'Split Definition': 'Раздельное определение', 'Triple Split Definition': 'Тройное разделение',
  'Quadruple Split Definition': 'Четверное разделение'
};
const definitionKeyRu = {
  none: 'Нет определённых центров', single: 'Единое определение', split: 'Раздельное определение',
  triple_split: 'Тройное разделение', quadruple_split: 'Четверное разделение'
};
const quarterRu = { Initiation:'Инициация', Civilization:'Цивилизация', Duality:'Двойственность', Mutation:'Мутация' };
const crossAngleRu = { right_angle:'Правоугольный', left_angle:'Левоугольный', juxtaposition:'Джакстапозиционный' };
const planetGlyph = { Sun:'☉',Earth:'⊕','North Node':'☊','South Node':'☋',Moon:'☽',Mercury:'☿',Venus:'♀',Mars:'♂',Jupiter:'♃',Saturn:'♄',Uranus:'♅',Neptune:'♆',Pluto:'♇' };
const planetRu = {
  Sun: 'Солнце', Earth: 'Земля', 'North Node': 'Северный узел', 'South Node': 'Южный узел',
  Moon: 'Луна', Mercury: 'Меркурий', Venus: 'Венера', Mars: 'Марс', Jupiter: 'Юпитер',
  Saturn: 'Сатурн', Uranus: 'Уран', Neptune: 'Нептун', Pluto: 'Плутон'
};
function openInfo(title, body, kicker = 'РАЗБОР КАРТЫ') {
  const panel = document.querySelector('#calculation-result #detail-panel') || document.querySelector('#global-detail-panel');
  panel.innerHTML = `<button class="detail-close" type="button" aria-label="Закрыть">×</button><span class="detail-kicker">${escapeHtml(kicker)}</span><h3>${escapeHtml(title)}</h3><div class="detail-copy">${body}</div>`;
  panel.hidden = false;
  panel.querySelector('.detail-close').addEventListener('click', () => panel.hidden = true);
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function plural(n, one, few, many) { const n10=n%10,n100=n%100; return n10===1&&n100!==11?one:n10>=2&&n10<=4&&(n100<12||n100>14)?few:many; }
function strategyFor(type) { return ({generator:'Ждать отклика',manifesting_generator:'Ждать отклика, затем информировать',projector:'Ждать приглашения',manifestor:'Информировать перед действием',reflector:'Ждать лунный цикл'})[type] || '—'; }
function renderBodygraph(chart, activations) {
  const activeByGate = new Map();
  for (const item of activations) {
    if (!activeByGate.has(item.gate)) activeByGate.set(item.gate, new Set());
    activeByGate.get(item.gate).add(item.chart);
  }
  const channels = CHANNELS.map(([gates,centers], index) => {
    const active = chart.activeChannels.find(x => x.gates.join('-') === gates.join('-'));
    const designComplete = gates.every(g => activeByGate.get(g)?.has('design'));
    const personalityComplete = gates.every(g => activeByGate.get(g)?.has('personality'));
    const colorClass = !active ? '' : designComplete && personalityComplete ? 'channel-both' : designComplete ? 'channel-design' : personalityComplete ? 'channel-personality' : 'channel-both';
    const d = fixedChannelPath(gates);
    return `<path class="channel-base ${active ? 'is-active' : ''}" d="${d}"/><path class="channel-ink ${colorClass}" data-channel-index="${index}" d="${d}" tabindex="${active ? '0' : '-1'}" role="${active ? 'button' : 'img'}" aria-label="Канал ${gates.join('–')}: ${active ? 'активен' : 'не собран'}"/>`;
  }).join('');
  const centers = Object.entries(CENTER_SHAPES).map(([key,shape]) => {
    const isDefined = chart.definedCenters.includes(key);
    const name = centerMeta[key][0];
    const element = shape.points
      ? `<polygon class="center-shape ${isDefined?'is-defined':'is-open'}" points="${shape.points}"/>`
      : `<rect class="center-shape ${isDefined?'is-defined':'is-open'}" x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}"/>`;
    return `<g class="body-center" data-map-center="${key}" tabindex="0" role="button" aria-label="${name}: ${isDefined?'определён':'открыт'}">${element}<text class="center-name" x="${shape.label[0]}" y="${shape.label[1]}">${name}</text></g>`;
  }).join('');
  const gates = Object.entries(GATE_POINTS).map(([gate,point]) => {
    const sources = activeByGate.get(Number(gate));
    const isInChannel = chart.activeChannels.some(ch => ch.gates.includes(Number(gate)));
    const sourceClass = sources?.size === 2 ? 'source-both' : sources?.has('design') ? 'source-design' : sources?.has('personality') ? 'source-personality' : '';
    const [x,y] = point;
    return `<g class="gate-mark ${sources ? 'is-active' : ''} ${isInChannel ? 'in-channel' : 'hanging'} ${sourceClass}" data-gate="${gate}" tabindex="${sources?'0':'-1'}" role="${sources?'button':'img'}" aria-label="Ворота ${gate}${sources ? isInChannel ? ', входят в активный канал' : ', висячие' : ''}"><rect x="${x-13}" y="${y-10}" width="26" height="20" rx="7"/><text x="${x}" y="${y+4}">${gate}</text></g>`;
  }).join('');
  return `<section class="result-layout"><div class="graph-card glass-card"><div class="card-heading"><div><span class="section-kicker">01 / БОДИГРАФ</span><h3>9 центров · 36 каналов · 64 ворот</h3></div><div class="map-legend"><span><i class="legend-dot defined"></i>Определён</span><span><i class="legend-dot open"></i>Открыт</span></div></div><div class="bodygraph-stage"><svg class="bodygraph-svg" viewBox="0 0 600 900" role="img" aria-label="Бодиграф с девятью центрами, 36 каналами и 64 воротами"><defs><linearGradient id="both-channel" x1="0" x2="1"><stop offset="0" stop-color="#9f263c"/><stop offset=".48" stop-color="#9f263c"/><stop offset=".52" stop-color="#26263a"/><stop offset="1" stop-color="#26263a"/></linearGradient></defs><g class="channel-layer">${channels}</g><g class="center-layer">${centers}</g><g class="gate-layer">${gates}</g></svg></div><div class="map-legend channel-legend"><span><i class="line-sample design"></i>Дизайн</span><span><i class="line-sample personality"></i>Личность</span><span><i class="line-sample both"></i>Обе активации</span></div><div class="map-inspector" id="map-inspector"><span>КАРТА</span><b>Выбери центр, канал или активированные ворота</b><p>Здесь показаны только расчётные связи и исходные активации.</p></div></div></section>`;
}

function renderPlanetColumn(title, kind, items) {
  return `<section class="planet-column ${kind}"><h3>${title}</h3>${items.map(item => `<button class="planet-row" type="button" data-activation="${kind}:${item.planet}" aria-expanded="false"><span class="planet-gate">${item.gate}.${item.line}</span><span class="planet-glyph" aria-hidden="true">${planetGlyph[item.planet]||''}</span><span class="planet-name">${planetRu[item.planet]||item.planet}</span><span class="fixing">${item.fixing==='exalted'?'▲':item.fixing==='detriment'?'▼':''}</span><span class="planet-extra">Цвет ${item.color} · Тон ${item.tone} · База ${item.base} · ${item.longitude.toFixed(5)}°</span></button>`).join('')}</section>`;
}

function renderResult(result, place, preliminary = false) {
  let section = document.querySelector('#calculation-result');
  if (!section) { section=document.createElement('section'); section.id='calculation-result'; section.className='result-wrap'; document.querySelector('#birth').after(section); }
  const c=result.chart;
  const strategy = strategyFor(c.type);
  const cross = c.incarnationCross;
  const crossGates=cross?.gates;
  section.innerHTML = `<div class="result-intro"><span class="section-kicker">${preliminary ? 'ПРЕДВАРИТЕЛЬНАЯ КАРТА · УСЛОВНОЕ ВРЕМЯ 12:00' : 'РАСЧЁТНАЯ КАРТА'}</span><h2>Твоя карта.</h2><p>${escapeHtml(place.name)} · ${escapeHtml(place.timeZone)}</p></div><div class="canonical-summary"><div><small>Type</small><b>${typeRu[c.type]||c.type}</b></div><div><small>Strategy</small><b>${strategy}</b></div><div><small>Inner Authority</small><b>${authorityRu[c.authority]||c.authority}</b></div><div><small>Profile</small><b>${c.profile||'—'}</b></div><div><small>Definition</small><b>${definitionKeyRu[c.definitionType]||c.definitionType}</b></div><div><small>Incarnation Cross</small><b>${cross?.name ? `${crossAngleRu[cross.angle]} · ${escapeHtml(cross.name)}` : '—'}</b><span>${cross?.quarter ? `Четверть: ${quarterRu[cross.quarter]||cross.quarter} · Ворота ${crossGates.personalitySun}/${crossGates.personalityEarth} | ${crossGates.designSun}/${crossGates.designEarth}` : ''}</span></div></div>${renderBodygraph(c,result.activations)}<section class="planet-columns"><div class="planet-columns-title"><span class="section-kicker">02 / ПЛАНЕТАРНЫЕ АКТИВАЦИИ</span><p>Нажми строку, чтобы увидеть Color · Tone · Base и точную долготу.</p></div>${renderPlanetColumn('ДИЗАЙН · КРАСНЫЙ','design',result.design)}${renderPlanetColumn('ЛИЧНОСТЬ · ЧЁРНЫЙ','personality',result.personality)}</section><div class="detail-panel" id="detail-panel" hidden></div><div class="method-note"><span>ИСХОДНЫЕ ДАННЫЕ</span><p>Personality Sun ${result.personality[0].gate}.${result.personality[0].line} · Personality Earth ${result.personality[1].gate}.${result.personality[1].line} · Design Sun ${result.design[0].gate}.${result.design[0].line} · Design Earth ${result.design[1].gate}.${result.design[1].line}. ${escapeHtml(result.method)}. Design moment: ${result.designUtc.toISOString()}.</p></div>`;
  section.querySelectorAll('[data-map-center]').forEach(button => button.addEventListener('click', () => {
    const key=button.dataset.mapCenter, name=centerMeta[key][0], defined=c.definedCenters.includes(key);
    const centerGates=CENTERS[key];
    const channels=c.activeChannels.filter(ch=>ch.centers.includes(key));
    const items=result.activations.filter(item=>centerGates.includes(item.gate));
    const info=section.querySelector('#map-inspector');
    info.innerHTML=`<span>ЦЕНТР</span><b>${name} · ${defined?'определён':'открыт'}</b><p>Активированные ворота: ${items.length?items.map(item=>`${item.gate}.${item.line}`).join(', '):'нет'}.</p><p>Полные каналы: ${channels.length?channels.map(ch=>ch.gates.join('–')).join(', '):'нет'}.</p>`;
  }));
  section.querySelectorAll('[data-channel-index]').forEach(path => path.addEventListener('click', () => {
    const [gates,centers]=CHANNELS[Number(path.dataset.channelIndex)];
    const channel=c.activeChannels.find(ch=>ch.gates.join('-')===gates.join('-'));
    const info=section.querySelector('#map-inspector');
    info.innerHTML=`<span>КАНАЛ ${channel?'АКТИВЕН':'НЕ СОБРАН'}</span><b>${gates.join('–')}</b><p>${centerMeta[centers[0]][0]} ↔ ${centerMeta[centers[1]][0]}.</p><p>${gates.map(g=>{const from=result.activations.filter(x=>x.gate===g);return `${g}: ${from.length?from.map(x=>`${planetRu[x.planet]} · ${x.chart==='design'?'Дизайн':'Личность'}`).join(', '):'не активированы'}`}).join(' · ')}</p>`;
  }));
  section.querySelectorAll('[data-gate]').forEach(node=>node.addEventListener('click',()=>{
    const gate=Number(node.dataset.gate), items=result.activations.filter(x=>x.gate===gate);
    if (!items.length) return;
    const channel=c.activeChannels.find(ch=>ch.gates.includes(gate));
    section.querySelector('#map-inspector').innerHTML=`<span>ВОРОТА ${channel?'В АКТИВНОМ КАНАЛЕ':'ВИСЯЧИЕ'}</span><b>${gate}</b><p>${items.map(item=>`${planetRu[item.planet]} · ${item.chart==='design'?'Дизайн':'Личность'} · линия ${item.line}`).join(' · ')}.</p><p>${channel?`Канал ${channel.gates.join('–')} · ${channel.centers.map(k=>centerMeta[k][0]).join(' ↔ ')}`:'Полный канал не сформирован: второй конец не активирован.'}</p>`;
  }));
  bindActivationButtons(section,result);
  section.scrollIntoView({behavior:'smooth',block:'start'});
}

function bindActivationButtons(section,result) {
  section.querySelectorAll('[data-activation]').forEach(button=>button.addEventListener('click',()=>{
    const expanded=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.classList.toggle('is-expanded',!expanded);
  }));
}

document.querySelectorAll('[data-center]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.center; openInfo(name, `<p>${escapeHtml(centerMeta[Object.keys(centerMeta).find(k=>centerMeta[k][0]===name)]?.[1] || '')}</p>`, 'ЭНЕРГЕТИЧЕСКИЙ ЦЕНТР');
}));
document.querySelectorAll('[data-principle]').forEach(button => button.addEventListener('click', () => {
  const [title,description] = button.dataset.principle.split('|');
  openInfo(title, `<p>${escapeHtml(description)}</p>`, 'ПОДХОД BODYGRAPH');
}));

form.addEventListener('submit', async event => {
  event.preventDefault();
  const date=document.querySelector('#date').value, time=unknownTimeInput.checked ? '12:00' : timeInput.value, city=document.querySelector('#place').value.trim();
  if (!date || !time || !city) { notice.textContent='Заполни дату и город рождения, а если время известно — укажи его.'; return; }
  const submit=form.querySelector('button[type="submit"]'); submit.disabled=true; submit.textContent='Рассчитываем…'; notice.textContent='Определяем часовой пояс и рассчитываем планетарные положения.';
  try {
    const place=await resolveBirthPlace(city);
    const birthUtc=localBirthToUtc(date,time,place.timeZone);
    const result=calculateFromUtc(birthUtc);
    renderResult(result,place,unknownTimeInput.checked);
    notice.textContent=unknownTimeInput.checked ? `Ориентировочная карта рассчитана с условным временем 12:00. Для него получено UTC ${birthUtc.toISOString()}.` : `Расчёт выполнен. Местное время переведено в UTC: ${birthUtc.toISOString()}.`;
  } catch(error) { console.error(error); notice.textContent=`Не удалось выполнить расчёт: ${error.message}`; }
  finally { submit.disabled=false; submit.innerHTML='Построить карту <span>→</span>'; }
});
