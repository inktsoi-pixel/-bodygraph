import { resolveBirthPlace, localBirthToUtc, calculateFromUtc } from './engine/birth-calculation.js?v=0.3.13';
import { CHANNELS, CENTERS } from './engine/bodygraph-core.js?v=0.3.13';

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
  Head: ['Голова', 'Вопросы, вдохновение и давление искать ответы.'],
  Ajna: ['Аджна', 'Осмысление, концепции и способы придавать форму мыслям.'],
  Throat: ['Горло', 'Выражение, коммуникация и проявление во внешнем мире.'],
  G: ['Центр G', 'Идентичность, любовь и ощущение направления.'],
  Heart: ['Эго / Сердце', 'Воля, обещания, самоценность и материальные ресурсы.'],
  Spleen: ['Селезёнка', 'Инстинкт, телесная осознанность и чувство безопасности.'],
  SolarPlexus: ['Солнечное сплетение', 'Эмоции, чувствительность и движение эмоциональной волны.'],
  Sacral: ['Сакрал', 'Жизненная энергия, отклик и устойчивость в деятельности.'],
  Root: ['Корень', 'Давление, стресс, импульс и энергия начинать движение.']
};
const typeRu = {
  'Manifesting Generator': 'Манифестирующий Генератор', Generator: 'Генератор',
  Projector: 'Проектор', Manifestor: 'Манифестор', Reflector: 'Рефлектор'
};
const authorityRu = {
  Emotional: 'Эмоциональный', Sacral: 'Сакральный', Splenic: 'Селезёночный',
  Ego: 'Эго', 'Self-Projected': 'Самопроецируемый', 'Mental / Environmental': 'Ментальный / средовой', Lunar: 'Лунный'
};
const definitionRu = {
  'No Definition': 'Без определения', 'Single Definition': 'Единое определение',
  'Split Definition': 'Раздельное определение', 'Triple Split Definition': 'Тройное разделение',
  'Quadruple Split Definition': 'Четверное разделение'
};
const planetRu = {
  Sun: 'Солнце', Earth: 'Земля', 'North Node': 'Северный узел', 'South Node': 'Южный узел',
  Moon: 'Луна', Mercury: 'Меркурий', Venus: 'Венера', Mars: 'Марс', Jupiter: 'Юпитер',
  Saturn: 'Сатурн', Uranus: 'Уран', Neptune: 'Нептун', Pluto: 'Плутон'
};
const lineGuides = [
  'Основа: разобраться в теме и создать надёжную базу.',
  'Естественность: раскрывать то, что получается без лишнего нажима, и замечать подходящий зов.',
  'Опыт: проверять на практике и учиться на том, что сработало или нет.',
  'Связи: делиться и находить возможности через отношения и окружение.',
  'Практичность: предлагать применимые решения, помня о чужих ожиданиях и проекциях.',
  'Перспектива: наблюдать, собирать опыт и постепенно воплощать его в собственном примере.'
];
const gateMeanings = {
  1: ['Творческое выражение', 'Тема собственного стиля, оригинальности и выражения внутреннего импульса.'],
  2: ['Направление', 'Тема восприимчивости к направлению и ориентирам движения по жизни.'],
  3: ['Начало и порядок', 'Тема первых шагов в новом: как постепенно находить порядок в хаосе.'],
  4: ['Поиск ответов', 'Тема логических объяснений и возможных решений для возникших вопросов.'],
  5: ['Ритм и ожидание', 'Тема устойчивых ритмов, повторения и ожидания подходящего момента.'],
  6: ['Границы и близость', 'Тема эмоционального трения, границ и сближения в отношениях.'],
  7: ['Направление группы', 'Тема роли, которая помогает коллективу выбрать направление.'],
  8: ['Личный вклад', 'Тема индивидуального стиля и вклада в общее дело.'],
  9: ['Сосредоточенность', 'Тема внимания к небольшим шагам и деталям выбранного дела.'],
  10: ['Самобытное поведение', 'Тема поведения, которое выражает собственные ценности и чувство себя.'],
  11: ['Идеи и образы', 'Тема появления идей и образов; сама идея ещё не обещает воплощения.'],
  12: ['Избирательное выражение', 'Тема выбора момента и формы для эмоционального самовыражения.'],
  13: ['Слушание и опыт', 'Тема внимательного слушания, историй и накопленного человеческого опыта.'],
  14: ['Ресурсы и направление', 'Тема энергии, ресурсов и их применения в выбранном направлении.'],
  15: ['Широкий диапазон', 'Тема разных ритмов и принятия широкого диапазона человеческого поведения.'],
  16: ['Навык и практика', 'Тема развития навыка через повторение, интерес и практику.'],
  17: ['Мнения и модели', 'Тема формирования мнений и логических способов объяснять закономерности.'],
  18: ['Улучшение', 'Тема замечать, что можно исправить, и стремиться улучшить систему.'],
  19: ['Чувствительность к нуждам', 'Тема замечать потребности, близость и взаимную зависимость.'],
  20: ['Присутствие в моменте', 'Тема осознавать настоящее и выражать то, что происходит сейчас.'],
  21: ['Управление ресурсами', 'Тема ответственности, контроля и распоряжения общими ресурсами.'],
  22: ['Открытость и грация', 'Тема эмоциональной открытости, такта и чувствительности к настроению.'],
  23: ['Простое объяснение', 'Тема переводить сложную мысль в понятные слова.'],
  24: ['Возвращение к мысли', 'Тема повторно обдумывать вопрос, пока не появится новое понимание.'],
  25: ['Открытость опыту', 'Тема непредвзятого отношения к опыту и принятия того, что есть.'],
  26: ['Передача ценности', 'Тема убедительно представлять ценность идеи или предложения и сохранять меру.'],
  27: ['Забота и поддержка', 'Тема заботиться о потребностях людей и распределять поддержку.'],
  28: ['Смысл через испытание', 'Тема выбирать трудности, которые кажутся достойными вложенных сил.'],
  29: ['Вовлечённость', 'Тема давать обязательство опыту и проверять его на практике.'],
  30: ['Желание пережить опыт', 'Тема сильного желания и эмоционального ожидания будущего опыта.'],
  31: ['Влияние и лидерство', 'Тема голоса, способного направлять группу, когда влияние признают.'],
  32: ['Продолжение и потенциал', 'Тема чувствовать, что имеет шанс сохраниться и развиваться дальше.'],
  33: ['Уединение и память', 'Тема отойти от событий, осмыслить прошлое и поделиться выводами.'],
  34: ['Сила действия', 'Тема телесной энергии, самостоятельности и способности действовать.'],
  35: ['Перемены и опыт', 'Тема движения к новому опыту и переменам.'],
  36: ['Переход через кризис', 'Тема эмоциональной адаптации к неопределённости и новым переживаниям.'],
  37: ['Взаимность и договорённость', 'Тема взаимной поддержки, принадлежности и семейных договорённостей.'],
  38: ['Борьба за смысл', 'Тема сопротивляться тому, что кажется лишённым смысла, и отстаивать ценное.'],
  39: ['Провокация и пробуждение', 'Тема провоцировать эмоциональный отклик и побуждать к движению.'],
  40: ['Труд и восстановление', 'Тема вкладываться в договорённости и сохранять пространство для отдыха.'],
  41: ['Предвкушение нового цикла', 'Тема воображать будущий опыт и чувствовать начало нового цикла.'],
  42: ['Рост и завершение', 'Тема развивать начатые процессы и доводить их до завершения.'],
  43: ['Необычное понимание', 'Тема личных инсайтов и нестандартного взгляда на задачу.'],
  44: ['Распознавание образцов', 'Тема замечать повторяющиеся модели поведения и прошлый опыт в настоящем.'],
  45: ['Общие ресурсы', 'Тема собирать и распределять ресурсы внутри сообщества или группы.'],
  46: ['Опыт тела', 'Тема телесного присутствия и обучения через непосредственный опыт.'],
  47: ['Осмысление опыта', 'Тема постепенно находить смысл в разрозненных впечатлениях и воспоминаниях.'],
  48: ['Глубина и мастерство', 'Тема углублять понимание и искать практичный ответ на задачу.'],
  49: ['Принципы и перемены', 'Тема эмоциональных принципов, взаимных условий и пересмотра договорённостей.'],
  50: ['Ценности и ответственность', 'Тема общих ценностей, заботы и ответственности перед группой.'],
  51: ['Неожиданное начало', 'Тема резкого сдвига, смелого импульса и выхода из привычного состояния.'],
  52: ['Неподвижность и фокус', 'Тема сдерживать движение, чтобы удерживать внимание на важном.'],
  53: ['Начало развития', 'Тема запускать процессы и начинать очередной цикл развития.'],
  54: ['Стремление и рост', 'Тема амбиций, стремления к росту и продвижения вверх.'],
  55: ['Дух и настроение', 'Тема эмоционального духа, настроения и переживания внутренней свободы.'],
  56: ['Истории и впечатления', 'Тема превращать впечатления и опыт в истории, которыми можно делиться.'],
  57: ['Интуиция настоящего', 'Тема мгновенного интуитивного восприятия текущей ситуации.'],
  58: ['Жизненность и улучшение', 'Тема жизненного тонуса и желания делать процессы лучше.'],
  59: ['Близость и контакт', 'Тема создавать близость и сокращать дистанцию между людьми.'],
  60: ['Ограничения и форма', 'Тема встречать ограничения и искать внутри них реальную форму действия.'],
  61: ['Внутренний вопрос', 'Тема внутреннего поиска и вопросов о том, что остаётся неизвестным.'],
  62: ['Детали и точность', 'Тема называть детали, упорядочивать факты и выражаться точно.'],
  63: ['Сомнение и проверка', 'Тема задавать вопросы и проверять, выдерживает ли объяснение проверку.'],
  64: ['Путаница и образы', 'Тема перерабатывать поток образов и впечатлений, прежде чем сложится смысл.']
};
const centerPosition = {
  Head: [260, 70], Ajna: [260, 190], Throat: [260, 315], G: [260, 445],
  Heart: [390, 445], Spleen: [115, 445], SolarPlexus: [390, 585], Sacral: [260, 585], Root: [260, 710]
};
const channelGeometry = CHANNELS.map(([gates, centers]) => ({ gates, a: centers[0], b: centers[1] }));

function openInfo(title, body, kicker = 'РАЗБОР КАРТЫ') {
  const panel = document.querySelector('#calculation-result #detail-panel') || document.querySelector('#global-detail-panel');
  panel.innerHTML = `<button class="detail-close" type="button" aria-label="Закрыть">×</button><span class="detail-kicker">${escapeHtml(kicker)}</span><h3>${escapeHtml(title)}</h3><div class="detail-copy">${body}</div>`;
  panel.hidden = false;
  panel.querySelector('.detail-close').addEventListener('click', () => panel.hidden = true);
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function textForCenter(key, defined) {
  const [name, meaning] = centerMeta[key];
  return `<p>${escapeHtml(meaning)}</p><p><b>${defined ? 'Определён' : 'Открыт'}</b> в этой карте. ${defined ? 'В системе это трактуется как более постоянная и повторяющаяся тема.' : 'В системе это трактуется как область восприимчивости и изменчивого опыта.'}</p><p class="caution">Это язык Human Design, а не научно установленное описание личности.</p>`;
}
function renderBodygraph(chart, activations) {
  const defined = new Set(chart.definedCenters);
  const activeChannelPairs = new Set(chart.channels.map(ch => ch.gates.slice().sort((a,b)=>a-b).join('-')));
  const centerNodes = Object.entries(centerPosition).map(([key, [x,y]], index) => {
    const [name] = centerMeta[key]; const isDefined = defined.has(key);
    const icon = ['✧','◇','✦','✳','⬡','◈','▽','✺','⌁'][index];
    const shape = key === 'Head' || key === 'Ajna' || key === 'G' ? 'diamond' : key === 'Throat' || key === 'Heart' || key === 'Sacral' ? 'rect' : 'triangle';
    return `<button class="map-center ${shape} ${isDefined ? 'is-defined' : 'is-open'}" style="--x:${x}px;--y:${y}px" data-map-center="${key}" aria-label="${name}: ${isDefined ? 'определён' : 'открыт'}"><span class="map-icon">${icon}</span><span class="map-label">${name}</span><span class="map-state">${isDefined ? 'определён' : 'открыт'}</span></button>`;
  }).join('');
  const channelLines = channelGeometry.map(({gates,a,b}, i) => {
    const [x1,y1] = centerPosition[a], [x2,y2] = centerPosition[b];
    const active = activeChannelPairs.has(gates.slice().sort((x,y)=>x-y).join('-'));
    return `<button class="map-channel ${active ? 'channel-active' : ''}" data-channel-index="${i}" style="left:${x1}px;top:${y1}px;width:${Math.hypot(x2-x1,y2-y1)}px;transform:rotate(${Math.atan2(y2-y1,x2-x1)}rad)" aria-label="Канал ${gates[0]}–${gates[1]} между центрами ${centerMeta[a][0]} и ${centerMeta[b][0]}"></button>`;
  }).join('');
  const gateButtons = chart.activeGates.slice().sort((a,b)=>a-b).map(gate => {
    const list = activations.filter(a => a.gate === gate);
    const [title, meaning] = gateMeanings[gate] || ['Тема ворот', 'Описание пока не добавлено.'];
    const sources = list.map(item=>`${planetRu[item.planet]||item.planet} · ${item.chart==='personality'?'Личность':'Дизайн'} · линия ${item.line}`).join('; ');
    return `<button class="gate-chip" type="button" data-gate="${gate}"><strong>Ворота ${gate} · ${escapeHtml(title)}</strong><span class="gate-meaning">${escapeHtml(meaning)}</span><small class="gate-sources">${escapeHtml(sources)}</small><small>${list.length} ${plural(list.length, 'активация', 'активации', 'активаций')} · нажми для подробностей</small></button>`;
  }).join('');
  const channelButtons = chart.channels.map(ch => `<button class="channel-chip" type="button" data-channel="${ch.gates.join('-')}">Канал ${ch.gates[0]}–${ch.gates[1]}<span>${ch.centers.map(c=>centerMeta[c][0]).join(' ↔ ')}</span></button>`).join('');
  return `<section class="result-layout"><div class="graph-card glass-card"><div class="card-heading"><div><span class="section-kicker">01 / КАРТА</span><h3>Твоя энергетическая схема</h3></div><div class="map-legend"><span><i class="legend-dot defined"></i>Определён</span><span><i class="legend-dot open"></i>Открыт</span></div></div><div class="bodygraph-stage"><div class="bodygraph-lines">${channelLines}</div><div class="bodygraph-centers">${centerNodes}</div></div><p class="map-hint">Нажми на центр или линию, чтобы исследовать связь. Наведи курсор на знак, чтобы увидеть название.</p><div class="map-inspector" id="map-inspector"><span>НАВИГАЦИЯ ПО КАРТЕ</span><b>Выбери элемент схемы</b><p>Здесь появится его описание и связанные активации.</p></div></div><aside class="insight-column"><button class="insight-card tone-lilac" data-insight="type"><span class="section-kicker">02 / ТИП</span><h3>${escapeHtml(typeRu[chart.type] || chart.type)}</h3><p>Как в системе описывается способ взаимодействия с жизнью.</p><span class="card-arrow">↗</span></button><button class="insight-card tone-peach" data-insight="strategy"><span class="section-kicker">03 / СТРАТЕГИЯ</span><h3>${strategyFor(chart.type)}</h3><p>Практический ориентир, а не приказ и не гарантия результата.</p><span class="card-arrow">↗</span></button><button class="insight-card tone-blue" data-insight="authority"><span class="section-kicker">04 / АВТОРИТЕТ</span><h3>${escapeHtml(authorityRu[chart.authority] || chart.authority)}</h3><p>Внутренний ориентир принятия решений в рамках системы.</p><span class="card-arrow">↗</span></button><button class="insight-card tone-mint" data-insight="definition"><span class="section-kicker">05 / СВЯЗНОСТЬ</span><h3>${escapeHtml(definitionRu[chart.definition] || chart.definition)}</h3><p>${chart.components.length} ${plural(chart.components.length, 'связная группа', 'связные группы', 'связных групп')} центров.</p><span class="card-arrow">↗</span></button><button class="insight-card tone-yellow" data-insight="profile"><span class="section-kicker">06 / ПРОФИЛЬ</span><h3>${escapeHtml(chart.profile || 'Не определён')}</h3><p>Две линии профиля: сознательная и бессознательная.</p><span class="card-arrow">↗</span></button></aside></section><section class="data-section"><div class="data-block"><div class="data-title"><span class="section-kicker">07 / СВЯЗИ</span><h3>Активированные каналы</h3></div><div class="chip-grid">${channelButtons || '<p>Полных активированных каналов нет.</p>'}</div></div><div class="data-block"><div class="data-title"><span class="section-kicker">08 / ВОРОТА</span><h3>Активированные ворота</h3></div><div class="chip-grid gates-grid">${gateButtons}</div></div><div class="data-block"><div class="data-title"><span class="section-kicker">09 / ПЛАНЕТЫ</span><h3>Активации личности и дизайна</h3></div><div class="activation-tabs"><button class="tab-button active" data-tab="personality">Личность</button><button class="tab-button" data-tab="design">Дизайн</button></div><div class="activation-grid" id="activation-grid">${activationMarkup(activations.filter(a=>a.chart==='personality'))}</div><div class="activation-detail" id="activation-detail" hidden aria-live="polite"></div></div></section>`;
}
function plural(n, one, few, many) { const n10=n%10,n100=n%100; return n10===1&&n100!==11?one:n10>=2&&n10<=4&&(n100<12||n100>14)?few:many; }
function strategyFor(type) { return ({Generator:'Ждать отклика', 'Manifesting Generator':'Ждать отклика, затем информировать', Projector:'Ждать приглашения', Manifestor:'Информировать перед действием', Reflector:'Ждать лунный цикл'})[type] || 'Изучать свой способ взаимодействия'; }
function activationMarkup(items) { return items.map(a => { const [title, meaning] = gateMeanings[a.gate] || ['Тема ворот', 'Описание пока не добавлено.']; return `<button class="activation-item" type="button" data-activation="${a.chart}:${a.planet}" aria-expanded="false"><span class="planet-name">${planetRu[a.planet] || a.planet}</span><b>Ворота ${a.gate} · ${escapeHtml(title)}</b><span class="activation-meaning">${escapeHtml(meaning)}</span><small>Линия ${a.line} · ${a.longitude.toFixed(3)}°</small></button>`; }).join(''); }
function renderResult(result, place, preliminary = false) {
  let section = document.querySelector('#calculation-result');
  if (!section) { section=document.createElement('section'); section.id='calculation-result'; section.className='result-wrap'; document.querySelector('#birth').after(section); }
  const c=result.chart;
  const strategy = strategyFor(c.type);
  section.innerHTML = `<div class="result-intro"><span class="section-kicker">${preliminary ? 'ПРЕДВАРИТЕЛЬНАЯ КАРТА · УСЛОВНОЕ ВРЕМЯ 12:00' : 'РАСЧЁТНАЯ КАРТА'}</span><h2>Твоя карта.</h2><p>${escapeHtml(place.name)} <span>·</span> ${escapeHtml(place.timeZone)}</p></div><div class="summary-strip"><button data-insight="type"><small>ТИП</small><b>${escapeHtml(typeRu[c.type] || c.type)}</b></button><button data-insight="profile"><small>ПРОФИЛЬ</small><b>${escapeHtml(c.profile || '—')}</b></button><button data-insight="authority"><small>АВТОРИТЕТ</small><b>${escapeHtml(authorityRu[c.authority] || c.authority)}</b></button><button data-insight="definition"><small>ОПРЕДЕЛЁННОСТЬ</small><b>${escapeHtml(definitionRu[c.definition] || c.definition)}</b></button></div>${renderBodygraph(c,result.activations)}<div class="detail-panel" id="detail-panel" hidden></div><div class="method-note"><span>МЕТОД И ОГРАНИЧЕНИЯ</span><p>${escapeHtml(result.method)}. Момент Дизайна: ${result.designUtc.toISOString()}. Ошибка солнечной долготы: ${result.designErrorDegrees.toExponential(2)}°. ${preliminary ? 'Время рождения неизвестно: для этой ориентировочной версии принято 12:00 по местному времени. Тип, профиль, ворота, линии и каналы могут измениться при уточнении времени.' : 'Это экспериментальная реализация, требующая независимой проверки по эталонным картам.'} Human Design не является научно подтверждённой диагностикой или прогнозом.</p></div>`;
  section.querySelectorAll('[data-map-center]').forEach(button => button.addEventListener('click', () => {
    const key=button.dataset.mapCenter, [name]=centerMeta[key], isDefined=c.definedCenters.includes(key);
    const info=section.querySelector('#map-inspector');
    const gates=CENTERS[key].filter(gate=>c.activeGates.includes(gate));
    const channels=c.channels.filter(channel=>channel.centers.includes(key));
    const source=activations.filter(item=>gates.includes(item.gate));
    const activationText=source.length ? source.map(item=>`${planetRu[item.planet]||item.planet} · ${item.chart==='personality'?'Личность':'Дизайн'} · линия ${item.line}`).join('; ') : 'нет';
    info.innerHTML=`<span>ЭНЕРГЕТИЧЕСКИЙ ЦЕНТР</span><b>${name} · ${isDefined?'определён':'открыт'}</b><p>${escapeHtml(centerMeta[key][1])}</p><p>${isDefined?'В расчёте центр считается определённым, потому что к нему подключён полный активированный канал.':'В расчёте нет полного активированного канала, который подключает этот центр.'}</p><p><b>Активированные ворота:</b> ${gates.length?gates.join(', '):'нет'}</p><p><b>Каналы:</b> ${channels.length?channels.map(ch=>ch.gates.join('–')).join(', '):'нет'}</p><p><b>Планетарные активации в этих воротах:</b> ${escapeHtml(activationText)}</p>`;
    section.querySelectorAll('[data-map-center]').forEach(x=>x.classList.toggle('selected',x===button));
  }));
  section.querySelectorAll('[data-channel-index]').forEach(button => button.addEventListener('click', () => {
    const i=Number(button.dataset.channelIndex), {gates,a,b}=channelGeometry[i];
    const channel=c.channels.find(ch=>ch.gates.slice().sort((x,y)=>x-y).join('-')===gates.slice().sort((x,y)=>x-y).join('-'));
    const info=section.querySelector('#map-inspector');
    const gateSources=gates.map(gate=>{
      const items=activations.filter(item=>item.gate===gate);
      return `Ворота ${gate}: ${items.length?items.map(item=>`${planetRu[item.planet]||item.planet}, линия ${item.line} (${item.chart==='personality'?'Личность':'Дизайн'})`).join('; '):'активаций нет'}`;
    });
    info.innerHTML=channel?`<span>АКТИВИРОВАННЫЙ КАНАЛ</span><b>${channel.gates[0]}–${channel.gates[1]}</b><p>Связывает центры ${centerMeta[a][0]} и ${centerMeta[b][0]}.</p><p>${escapeHtml(gateSources.join('. '))}.</p>`:`<span>КАНАЛ НЕ СОБРАН</span><b>${centerMeta[a][0]} ↔ ${centerMeta[b][0]}</b><p>Для полного канала нужны оба ворота: ${gates.join(' и ')}. ${escapeHtml(gateSources.join('. '))}.</p>`;
  }));
  section.querySelectorAll('[data-gate]').forEach(button=>button.addEventListener('click',()=>{
    const gate=Number(button.dataset.gate), items=result.activations.filter(a=>a.gate===gate);
    const [title, meaning] = gateMeanings[gate] || ['Тема ворот', 'Описание пока не добавлено.'];
    openInfo(`Ворота ${gate} · ${title}`, `<p>${escapeHtml(meaning)}</p><p>В этой системе ворота обозначают тематическую часть карты. Их номер определяется по положению планеты на колесе из 64 секторов; линия — один из шести равных участков внутри сектора.</p><p>Активации в твоей карте:</p><ul>${items.map(a=>`<li>${a.chart==='personality'?'Личность':'Дизайн'} · ${planetRu[a.planet]||a.planet}, линия ${a.line}: ${escapeHtml(lineGuides[a.line-1])} Долгота ${a.longitude.toFixed(3)}°.</li>`).join('')}</ul><p class="caution">Это символический язык Human Design, не научно установленная характеристика человека. Значение зависит от линии, планеты и связей в карте.</p>`, 'АКТИВАЦИЯ ВОРОТ');
  }));
  section.querySelectorAll('[data-channel]').forEach(button=>button.addEventListener('click',()=>{
    const ch=c.channels.find(x=>x.gates.join('-')===button.dataset.channel);
    const details=ch.gates.map(gate=>{
      const items=result.activations.filter(item=>item.gate===gate);
      return `<li>Ворота ${gate}: ${items.map(item=>`${planetRu[item.planet]||item.planet} · ${item.chart==='personality'?'Личность':'Дизайн'} · линия ${item.line}`).join('; ')}</li>`;
    }).join('');
    openInfo(`Канал ${ch.gates[0]}–${ch.gates[1]}`, `<p>Соединяет центры ${ch.centers.map(x=>centerMeta[x][0]).join(' и ')}. В модели канал появляется, когда активированы оба входящих в него ворот.</p><ul>${details}</ul>`, 'АКТИВИРОВАННЫЙ КАНАЛ');
  }));
  section.querySelectorAll('[data-insight]').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.insight;
    const data={
      type:[typeRu[c.type]||c.type,`Как он получен здесь: ${c.type==='Reflector'?'в расчёте нет определённых центров':c.type==='Generator'?'определён Сакрал, но алгоритм не нашёл путь от моторного центра к Горлу':c.type==='Manifesting Generator'?'определён Сакрал и найден путь от моторного центра к Горлу':c.type==='Manifestor'?'Сакрал не определён, но найден путь от другого моторного центра к Горлу':'есть определённые центры, но правила Генератора и Манифестора не выполнены'}. Это правило текущей версии программы, а не независимое подтверждение типа.`],
      strategy:[strategy,`Это стандартная формулировка, связанная в интерфейсе с типом «${typeRu[c.type]||c.type}». Стратегия не вычисляется отдельно из эфемерид. Воспринимай её как термин системы, а не как обязательное поведение.`],
      authority:[authorityRu[c.authority]||c.authority,`Правило этой версии: сначала проверяется определённое Солнечное сплетение, затем Сакрал, Селезёнка, Эго и связь G-центра с Горлом. Если ни одно правило не подошло, ставится ментальный / средовой авторитет; для Рефлектора — лунный. Это приоритеты именно текущего алгоритма.`],
      definition:[definitionRu[c.definition]||c.definition,`Связные группы считаются по графу активированных каналов: центры в одной группе соединены цепочкой каналов. Здесь ${c.components.length} ${plural(c.components.length,'группа','группы','групп')}. Это техническая характеристика связности в модели.`],
      profile:[c.profile||'Не определён',`Первая цифра — линия Солнца Личности на момент рождения (${c.profile?.split('/')[0]||'—'}); вторая — линия Солнца Дизайна (${c.profile?.split('/')[1]||'—'}). Каждая линия — один из шести участков ворот. Это расчётное обозначение; содержательные трактовки линий в проекте пока не заданы.`]
    };
    openInfo(data[key][0],`<p>${escapeHtml(data[key][1])}</p>`, 'ПАРАМЕТР КАРТЫ');
  }));
  section.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>{
    section.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===button));
    const kind=button.dataset.tab;
    section.querySelector('#activation-grid').innerHTML=activationMarkup(result.activations.filter(a=>a.chart===kind));
    bindActivationButtons(section,result);
  }));
  bindActivationButtons(section,result);
  section.scrollIntoView({behavior:'smooth',block:'start'});
}
function bindActivationButtons(section,result) {
  section.querySelectorAll('[data-activation]').forEach(button=>button.addEventListener('click',()=>{
    const [chart,planet]=button.dataset.activation.split(':');
    const a=result.activations.find(x=>x.chart===chart&&x.planet===planet);
    if (!a) return;
    const [title, meaning] = gateMeanings[a.gate] || ['Тема ворот', 'Описание пока не добавлено.'];
    const detail = section.querySelector('#activation-detail');
    section.querySelectorAll('[data-activation]').forEach(item=>{ item.setAttribute('aria-expanded', String(item===button)); item.classList.toggle('is-selected', item===button); });
    detail.innerHTML = `<span class="detail-kicker">${chart==='personality'?'АКТИВАЦИЯ ЛИЧНОСТИ':'АКТИВАЦИЯ ДИЗАЙНА'}</span><h4>${escapeHtml(planetRu[planet]||planet)} · Ворота ${a.gate}: ${escapeHtml(title)}</h4><p>${escapeHtml(meaning)}</p><p><b>Линия ${a.line}.</b> ${escapeHtml(lineGuides[a.line-1] || '')}</p><p class="activation-origin">Положение ${escapeHtml(planetRu[planet]||planet)} на момент ${chart==='personality'?'рождения':'Дизайна'}: ${a.longitude.toFixed(5)}°. Ворота и линия рассчитаны из этой долготы.</p><p class="caution">Это символическая трактовка Human Design. Линия добавляет оттенок к общей теме ворот; это не научное описание личности.</p>`;
    detail.hidden = false;
    detail.scrollIntoView({ behavior:'smooth', block:'center' });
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
