import { resolveBirthPlace, localBirthToUtc, calculateFromUtc } from './engine/birth-calculation.js?v=0.3.25';
import { CHANNELS, CENTERS } from './engine/bodygraph-core.js?v=0.3.25';
import { CENTER_SHAPES, GATE_POINTS, fixedChannelPath } from './engine/bodygraph-layout.js?v=0.3.25';
import { GATE_GUIDE, LINE_GUIDE, CENTER_GUIDE, CHART_HELP } from './engine/descriptions.js?v=0.3.25';

const form = document.querySelector('#birth-form');
const notice = document.querySelector('#notice');
const timeInput = document.querySelector('#time');
const unknownTimeInput = document.querySelector('#unknown-time');
const placeInput = document.querySelector('#place');
const placeResults = document.querySelector('#place-results');
let selectedPlace = null;
let placeLookupTimer = null;
let placeLookupController = null;
let lastPlaceLookupAt = 0;
let rememberedTime = timeInput.value;

function closePlaceResults() {
  placeResults.hidden = true;
  placeInput.setAttribute('aria-expanded','false');
}
function showPlaceMessage(message) {
  placeResults.innerHTML = `<div class="place-message">${escapeHtml(message)}</div>`;
  placeResults.hidden = false;
  placeInput.setAttribute('aria-expanded','true');
}
function labelForPhoton(properties) {
  const parts=[properties.name,properties.city,properties.state,properties.country]
    .map(value=>String(value||'').trim()).filter(Boolean);
  return [...new Set(parts)].join(', ');
}
function schedulePlaceLookup() {
  clearTimeout(placeLookupTimer);
  if (placeLookupController) placeLookupController.abort();
  selectedPlace=null;
  const query=placeInput.value.trim();
  if (query.length<2) { closePlaceResults(); return; }
  placeLookupTimer=setTimeout(async()=>{
    const wait=Math.max(0,1000-(Date.now()-lastPlaceLookupAt));
    if(wait) await new Promise(resolve=>setTimeout(resolve,wait));
    if(placeInput.value.trim()!==query) return;
    placeLookupController=new AbortController();
    const controller=placeLookupController;
    lastPlaceLookupAt=Date.now();
    showPlaceMessage('Ищу варианты в геобазе…');
    try {
      const url=new URL('https://photon.komoot.io/api/');
      // Photon supports de/en/fr, not ru; an unsupported lang returns HTTP 400.
      // Leave language unset so the geocoder can return results in its default language.
      url.search=new URLSearchParams({q:query,limit:'6'});
      const response=await fetch(url,{headers:{Accept:'application/json'},signal:controller.signal});
      if(!response.ok) throw new Error('Геобаза временно недоступна. Попробуй ещё раз.');
      const data=await response.json();
      if(controller!==placeLookupController || placeInput.value.trim()!==query) return;
      const places=(data.features||[]).map(feature=>{
        const [lon,lat]=feature.geometry?.coordinates||[];
        const label=labelForPhoton(feature.properties||{});
        return {label,lat:Number(lat),lon:Number(lon)};
      }).filter(place=>place.label&&Number.isFinite(place.lat)&&Number.isFinite(place.lon));
      if(!places.length) { showPlaceMessage('Ничего не найдено. Добавь область или страну.'); return; }
      placeResults.innerHTML=places.map((place,index)=>`<button class="place-option" type="button" role="option" data-place-index="${index}"><strong>${escapeHtml(place.label.split(',')[0])}</strong><span>${escapeHtml(place.label.split(',').slice(1).join(',').trim())}</span></button>`).join('');
      placeResults.hidden=false;
      placeInput.setAttribute('aria-expanded','true');
      placeResults.querySelectorAll('[data-place-index]').forEach(button=>button.addEventListener('click',()=>{
        selectedPlace=places[Number(button.dataset.placeIndex)];
        placeInput.value=selectedPlace.label;
        closePlaceResults();
        notice.textContent=`Выбрано место: ${selectedPlace.label}. Координаты и часовой пояс определены.`;
      }));
    } catch(error) {
      if(error.name==='AbortError') return;
      showPlaceMessage(error.message||'Не удалось найти город. Проверь подключение и повтори поиск.');
    }
  },600);
}
placeInput.addEventListener('input',schedulePlaceLookup);
placeInput.addEventListener('focus',()=>{if(placeInput.value.trim().length>=2&&!selectedPlace)schedulePlaceLookup();});
placeInput.addEventListener('keydown',event=>{if(event.key==='Escape')closePlaceResults();});
document.addEventListener('click',event=>{if(!event.target.closest('.place-control'))closePlaceResults();});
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
const planetRoleRu = {
  Sun:'главная тема этого столбца', Earth:'опора и уравновешивание темы Солнца',
  'North Node':'направление среды и опыта во второй части жизни', 'South Node':'привычный фон и среда раннего периода',
  Moon:'побуждение и движущая сила', Mercury:'то, что стремится быть выраженным',
  Venus:'ценности и личные правила', Mars:'энергия действия и обучение через опыт',
  Jupiter:'расширение и принципы', Saturn:'границы, ответственность и проверка',
  Uranus:'необычный или независимый способ проявления', Neptune:'тема, которая может оставаться неясной',
  Pluto:'глубокая перестройка и настойчивое внимание'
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
function buildAiCopyText(result) {
  const activationLines = items => items.map(item => `${planetRu[item.planet]||item.planet}: ворота ${item.gate}, линия ${item.line}`);
  return [
    'МОЙ БОДИГРАФ · ДАННЫЕ ДЛЯ РАЗБОРА',
    'Чёрный столбец — Личность, сознательные активации на момент рождения.',
    'Красный столбец — Дизайн, бессознательные активации примерно за 88° до рождения.',
    '',
    'ЛИЧНОСТЬ · ЧЁРНЫЙ СТОЛБЕЦ · СОЗНАТЕЛЬНОЕ',
    ...activationLines(result.personality),
    '',
    'ДИЗАЙН · КРАСНЫЙ СТОЛБЕЦ · БЕССОЗНАТЕЛЬНОЕ',
    ...activationLines(result.design),
    '',
    'ЗАПРОС ДЛЯ РАЗБОРА',
    'Сделай подробный и понятный разбор этих активаций Human Design. Перед тем как объяснять конкретные ворота и линии, проверь их значения по актуальным веб-источникам и укажи ссылки на источники. Не полагайся только на память и не подменяй проверку общими фразами.',
    'Для каждой активации объясни отдельно: тему ворот, смысл указанной линии именно в этих воротах, роль планеты, и что меняет её положение в сознательном (чёрном) или бессознательном (красном) столбце. Затем аккуратно покажи связи между активациями, но не смешивай разные ворота в один общий шаблон.',
    'Пиши простыми словами, но содержательно. Разделяй подтверждённые описания источников и интерпретацию системы. Если не находишь надёжного подтверждения или источники расходятся, прямо скажи об этом и уточни, что нужно проверить. Не выдавай Human Design за научный диагноз или доказанное описание личности.'
  ].join('\n');
}
async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea=document.createElement('textarea');
  textarea.value=text;
  textarea.setAttribute('readonly','');
  textarea.style.position='fixed';
  textarea.style.opacity='0';
  document.body.append(textarea);
  textarea.select();
  const copied=document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('Буфер обмена недоступен.');
}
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
    const activeEnds = gates.map(g => activeByGate.has(g));
    const partialIndex = active ? -1 : activeEnds.findIndex(Boolean);
    const partialSources = partialIndex < 0 ? null : activeByGate.get(gates[partialIndex]);
    const colorClass = active
      ? designComplete && personalityComplete ? 'channel-both' : designComplete ? 'channel-design' : personalityComplete ? 'channel-personality' : 'channel-both'
      : partialSources?.size === 2 ? 'channel-both'
        : partialSources?.has('design') ? 'channel-design'
          : partialSources?.has('personality') ? 'channel-personality' : '';
    const d = fixedChannelPath(gates);
    const partialAttrs = partialIndex < 0 ? '' : `pathLength="100" stroke-dasharray="50 50" stroke-dashoffset="${partialIndex===0?'0':'-50'}"`;
    const channelState = active ? 'собран' : partialIndex >= 0 ? `активированы только ворота ${gates[partialIndex]}` : 'не собран';
    return `<path class="channel-base ${active ? 'is-active' : ''}" d="${d}"/><path class="channel-ink ${colorClass} ${partialIndex>=0?'is-partial':''}" data-channel-index="${index}" d="${d}" ${partialAttrs} tabindex="${active||partialIndex>=0?'0':'-1'}" role="${active||partialIndex>=0?'button':'img'}" aria-label="Канал ${gates.join('–')}: ${channelState}"/>`;
  }).join('');
  const centers = Object.entries(CENTER_SHAPES).map(([key,shape]) => {
    const isDefined = chart.definedCenters.includes(key);
    const name = centerMeta[key][0];
    const element = shape.points
      ? `<polygon class="center-shape ${isDefined?'is-defined':'is-open'}" points="${shape.points}"/>`
      : `<rect class="center-shape ${isDefined?'is-defined':'is-open'}" x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}"/>`;
    return `<g class="body-center" data-map-center="${key}" tabindex="0" role="button" aria-label="${name}: ${isDefined?'определён':'открыт'}">${element}${shape.label?`<text class="center-name" x="${shape.label[0]}" y="${shape.label[1]}">${name}</text>`:''}</g>`;
  }).join('');
  const gates = Object.entries(GATE_POINTS).map(([gate,point]) => {
    const sources = activeByGate.get(Number(gate));
    const isInChannel = chart.activeChannels.some(ch => ch.gates.includes(Number(gate)));
    const sourceClass = sources?.size === 2 ? 'source-both' : sources?.has('design') ? 'source-design' : sources?.has('personality') ? 'source-personality' : '';
    const [x,y] = point;
    const compact=gate==='40';
    return `<g class="gate-mark ${compact?'compact':''} ${sources ? 'is-active' : ''} ${isInChannel ? 'in-channel' : 'hanging'} ${sourceClass}" data-gate="${gate}" tabindex="${sources?'0':'-1'}" role="${sources?'button':'img'}" aria-label="Ворота ${gate}${sources ? isInChannel ? ', входят в активный канал' : ', висячие' : ''}"><rect x="${x-(compact?8:12)}" y="${y-(compact?7:9)}" width="${compact?16:24}" height="${compact?14:18}" rx="7"/><text x="${x}" y="${y+4}">${gate}</text></g>`;
  }).join('');
  return `<section class="result-layout"><div class="graph-card glass-card"><div class="card-heading"><div><span class="section-kicker">01 / БОДИГРАФ</span><h3>9 центров · 36 каналов · 64 ворот</h3></div><div class="map-legend"><span><i class="legend-dot defined"></i>Определён</span><span><i class="legend-dot open"></i>Открыт</span></div></div><div class="bodygraph-stage"><svg class="bodygraph-svg" viewBox="0 0 800 1280" role="img" aria-label="Бодиграф с девятью центрами, 36 каналами и 64 воротами"><defs><linearGradient id="both-channel" x1="0" x2="1"><stop offset="0" stop-color="#9f263c"/><stop offset=".48" stop-color="#9f263c"/><stop offset=".52" stop-color="#26263a"/><stop offset="1" stop-color="#26263a"/></linearGradient><linearGradient id="defined-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dcd5f5" stop-opacity=".76"/><stop offset=".55" stop-color="#d5eaf0" stop-opacity=".63"/><stop offset="1" stop-color="#f5e1d8" stop-opacity=".58"/></linearGradient><linearGradient id="open-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".72"/><stop offset="1" stop-color="#edf0f7" stop-opacity=".56"/></linearGradient></defs><g class="channel-layer">${channels}</g><g class="center-layer">${centers}</g><g class="gate-layer">${gates}</g></svg></div><div class="map-legend channel-legend"><span><i class="line-sample design"></i>Дизайн</span><span><i class="line-sample personality"></i>Личность</span><span><i class="line-sample both"></i>Обе активации</span></div><button class="copy-ai-button" type="button" data-copy-ai>Скопировать для ИИ <span>↗</span></button><span class="copy-ai-status" aria-live="polite"></span><div class="map-inspector" id="map-inspector"><span>КАРТА</span><b>Выбери центр, канал или активированные ворота</b><p>Закрашен центр — есть полный канал. Полоса канала показывает активированные ворота, даже если его второй конец открыт.</p></div></div></section>`;
}

function renderPlanetColumn(title, kind, items, chart) {
  return `<section class="planet-column ${kind}"><h3>${title}</h3>${items.map(item => {
    const gateInfo=GATE_GUIDE[item.gate]||['Ворота','Описание для этих ворот пока отсутствует.'];
    const lineInfo=LINE_GUIDE[item.line]||['Линия',''];
    const channel=chart.activeChannels.find(ch=>ch.gates.includes(item.gate));
    const possible=CHANNELS.find(([pair])=>pair.includes(item.gate));
    const partner=possible?.[0].find(g=>g!==item.gate);
    const channelText=channel?`Входят в собранный канал ${channel.gates.join('–')} (${channel.centers.map(k=>centerMeta[k][0]).join(' ↔ ')}).`:`Висячие ворота: второй конец канала — ворота ${partner}; они не активированы.`;
    return `<button class="planet-row" type="button" data-activation="${kind}:${item.planet}" aria-expanded="false"><span class="planet-gate">${item.gate}.${item.line}</span><span class="planet-glyph" aria-hidden="true">${planetGlyph[item.planet]||''}</span><span class="planet-name">${planetRu[item.planet]||item.planet}</span><span class="fixing">${item.fixing==='exalted'?'▲':item.fixing==='detriment'?'▼':''}</span><span class="planet-extra"><strong>Ворота ${item.gate} · ${escapeHtml(gateInfo[0])}</strong><span>${escapeHtml(gateInfo[1])}</span><strong>Линия ${item.line} · ${escapeHtml(lineInfo[0])}</strong><span>${escapeHtml(lineInfo[1])}</span><span>${escapeHtml(channelText)}</span><span>Планета: ${escapeHtml(planetRoleRu[item.planet]||'показывает отдельный аспект активации')}.</span><span class="technical-values">Расчётные параметры: Цвет ${item.color} · Тон ${item.tone} · База ${item.base} · долгота ${item.longitude.toFixed(5)}°.</span></span></button>`;
  }).join('')}</section>`;
}

function renderResult(result, place, preliminary = false) {
  let section = document.querySelector('#calculation-result');
  if (!section) { section=document.createElement('section'); section.id='calculation-result'; section.className='result-wrap'; document.querySelector('#birth').after(section); }
  const c=result.chart;
  const strategy = strategyFor(c.type);
  const cross = c.incarnationCross;
  const crossGates=cross?.gates;
  section.innerHTML = `<div class="result-intro"><span class="section-kicker">${preliminary ? 'ПРЕДВАРИТЕЛЬНАЯ КАРТА · УСЛОВНОЕ ВРЕМЯ 12:00' : 'РАСЧЁТНАЯ КАРТА'}</span><h2>Твоя карта.</h2><p>${escapeHtml(place.name)} · ${escapeHtml(place.timeZone)}</p></div><div class="canonical-summary"><div><small>Тип</small><b>${typeRu[c.type]||c.type}</b></div><div><small>Стратегия</small><b>${strategy}</b></div><div><small>Внутренний авторитет</small><b>${authorityRu[c.authority]||c.authority}</b></div><div><small>Профиль</small><b>${c.profile||'—'}</b></div><div><small>Определённость</small><b>${definitionKeyRu[c.definitionType]||c.definitionType}</b></div><div><small>Инкарнационный крест</small><b>${cross?.name ? `${crossAngleRu[cross.angle]} · ${escapeHtml(cross.name)}` : '—'}</b><span>${cross?.quarter ? `Четверть: ${quarterRu[cross.quarter]||cross.quarter} · Ворота ${crossGates.personalitySun}/${crossGates.personalityEarth} | ${crossGates.designSun}/${crossGates.designEarth}` : ''}</span></div></div><section class="chart-guide"><h3>Как читать результат</h3><div><article><b>Ворота и линии</b><p>${CHART_HELP.gate}</p></article><article><b>Центры и каналы</b><p>${CHART_HELP.centers} ${CHART_HELP.channel}</p></article><article><b>Цвет активации</b><p>${CHART_HELP.planets}</p></article><article><b>Цвет · тон · база</b><p>${CHART_HELP.substructure}</p></article><article><b>Тип, стратегия, профиль</b><p>${CHART_HELP.structure}</p></article></div></section>${renderBodygraph(c,result.activations)}<section class="planet-columns"><div class="planet-columns-title"><span class="section-kicker">02 / ПЛАНЕТАРНЫЕ АКТИВАЦИИ</span><p>Нажми строку — покажу тему ворот, смысл линии и состояние канала.</p></div>${renderPlanetColumn('ДИЗАЙН · КРАСНЫЙ','design',result.design,c)}${renderPlanetColumn('ЛИЧНОСТЬ · ЧЁРНЫЙ','personality',result.personality,c)}</section><div class="detail-panel" id="detail-panel" hidden></div><div class="method-note"><span>ИСХОДНЫЕ ДАННЫЕ</span><p>Personality Sun ${result.personality[0].gate}.${result.personality[0].line} · Personality Earth ${result.personality[1].gate}.${result.personality[1].line} · Design Sun ${result.design[0].gate}.${result.design[0].line} · Design Earth ${result.design[1].gate}.${result.design[1].line}. ${escapeHtml(result.method)}. Design moment: ${result.designUtc.toISOString()}.</p></div>`;
  section.querySelectorAll('[data-map-center]').forEach(button => button.addEventListener('click', () => {
    const key=button.dataset.mapCenter, name=centerMeta[key][0], defined=c.definedCenters.includes(key);
    const centerGates=CENTERS[key];
    const channels=c.activeChannels.filter(ch=>ch.centers.includes(key));
    const items=result.activations.filter(item=>centerGates.includes(item.gate));
    const info=section.querySelector('#map-inspector');
    info.innerHTML=`<span>ЦЕНТР · ${defined?'ОПРЕДЕЛЁН':'ОТКРЫТ'}</span><b>${name}</b><p>${escapeHtml(CENTER_GUIDE[key]||'')}</p><p>Активированные ворота: ${items.length?items.map(item=>`${item.gate}.${item.line}`).join(', '):'нет'}.</p><p>Собранные каналы: ${channels.length?channels.map(ch=>ch.gates.join('–')).join(', '):'нет'}.</p>`;
  }));
  section.querySelectorAll('[data-channel-index]').forEach(path => path.addEventListener('click', () => {
    const [gates,centers]=CHANNELS[Number(path.dataset.channelIndex)];
    const channel=c.activeChannels.find(ch=>ch.gates.join('-')===gates.join('-'));
    const info=section.querySelector('#map-inspector');
    const activated=gates.filter(g=>result.activations.some(x=>x.gate===g));
    const channelState=channel?'СОБРАН':activated.length===1?'АКТИВИРОВАНА ПОЛОВИНА':'НЕ СОБРАН';
    info.innerHTML=`<span>КАНАЛ · ${channelState}</span><b>${gates.join('–')}</b><p>${escapeHtml(CHART_HELP.channel)}</p><p>Соединяет: ${centerMeta[centers[0]][0]} ↔ ${centerMeta[centers[1]][0]}.</p><p>${gates.map(g=>{const from=result.activations.filter(x=>x.gate===g);return `Ворота ${g}: ${from.length?from.map(x=>`${planetRu[x.planet]} · ${x.chart==='design'?'Дизайн':'Личность'}`).join(', '):'не активированы'}`}).join(' · ')}</p>`;
  }));
  section.querySelectorAll('[data-gate]').forEach(node=>node.addEventListener('click',()=>{
    const gate=Number(node.dataset.gate), items=result.activations.filter(x=>x.gate===gate);
    if (!items.length) return;
    const channel=c.activeChannels.find(ch=>ch.gates.includes(gate));
    const [gateTitle,gateText]=GATE_GUIDE[gate]||['Ворота','Описание для этих ворот пока отсутствует.'];
    section.querySelector('#map-inspector').innerHTML=`<span>ВОРОТА ${channel?'В СОБРАННОМ КАНАЛЕ':'ВИСЯЧИЕ'}</span><b>${gate} · ${escapeHtml(gateTitle)}</b><p>${escapeHtml(gateText)}</p><p>${items.map(item=>`${planetRu[item.planet]} · ${item.chart==='design'?'Дизайн':'Личность'} · линия ${item.line} (${LINE_GUIDE[item.line]?.[0]||''})`).join(' · ')}.</p><p>${channel?`Канал ${channel.gates.join('–')} · ${channel.centers.map(k=>centerMeta[k][0]).join(' ↔ ')}.`:escapeHtml(CHART_HELP.hanging)}</p>`;
  }));
  const copyButton=section.querySelector('[data-copy-ai]');
  const copyStatus=section.querySelector('.copy-ai-status');
  copyButton.addEventListener('click',async()=>{
    try {
      await copyText(buildAiCopyText(result));
      copyButton.innerHTML='Скопировано <span aria-hidden="true">✓</span>';
      copyStatus.textContent='Данные и запрос для Gemini скопированы. Вставь их в чат.';
    } catch(error) {
      copyStatus.textContent=error.message||'Не удалось скопировать. Попробуй ещё раз.';
    }
  });
  bindActivationButtons(section,result);
  section.scrollIntoView({behavior:'smooth',block:'start'});
}

function bindActivationButtons(section,result) {
  section.querySelectorAll('[data-activation]').forEach(button=>button.addEventListener('click',()=>{
    const expanded=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.classList.toggle('is-expanded',!expanded);
    if (!expanded) button.scrollIntoView({behavior:'smooth',block:'nearest'});
  }));
}

document.querySelectorAll('[data-center]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.center, key=Object.keys(centerMeta).find(k=>centerMeta[k][0]===name);
  openInfo(name, `<p>${escapeHtml(CENTER_GUIDE[key]||'')}</p><p class="caution">Это описание термина внутри системы Human Design, а не медицинское или научное заключение.</p>`, 'ЭНЕРГЕТИЧЕСКИЙ ЦЕНТР');
}));
document.querySelectorAll('[data-principle]').forEach(button => button.addEventListener('click', () => {
  const [title,description] = button.dataset.principle.split('|');
  openInfo(title, `<p>${escapeHtml(description)}</p>`, 'ПОДХОД BODYGRAPH');
}));

form.addEventListener('submit', async event => {
  event.preventDefault();
  const date=document.querySelector('#date').value, time=unknownTimeInput.checked ? '12:00' : timeInput.value;
  if (!date || !time || !placeInput.value.trim()) { notice.textContent='Заполни дату и время рождения, затем выбери город из подсказок.'; return; }
  if (!selectedPlace) { notice.textContent='Нужно выбрать город из списка, чтобы использовать его координаты и часовой пояс.'; schedulePlaceLookup(); placeInput.focus(); return; }
  const submit=form.querySelector('button[type="submit"]'); submit.disabled=true; submit.textContent='Рассчитываем…'; notice.textContent='Определяем часовой пояс и рассчитываем планетарные положения.';
  try {
    const place=resolveBirthPlace(selectedPlace);
    const birthUtc=localBirthToUtc(date,time,place.timeZone);
    const result=calculateFromUtc(birthUtc);
    renderResult(result,place,unknownTimeInput.checked);
    notice.textContent=unknownTimeInput.checked ? `Ориентировочная карта рассчитана с условным временем 12:00. Для него получено UTC ${birthUtc.toISOString()}.` : `Расчёт выполнен. Местное время переведено в UTC: ${birthUtc.toISOString()}.`;
  } catch(error) { console.error(error); notice.textContent=`Не удалось выполнить расчёт: ${error.message}`; }
  finally { submit.disabled=false; submit.innerHTML='Построить карту <span>→</span>'; }
});
