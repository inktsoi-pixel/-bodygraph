Warning: truncated output (original token count: 9857)
Total output lines: 263

import { resolveBirthPlace, localBirthToUtc, calculateFromUtc } from './engine/birth-calculation.js?v=0.3.15';
import { CHANNELS, CENTERS } from './engine/bodygraph-core.js?v=0.3.15';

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
  33: ['Уединение и память', 'Тема отойти от событий, осмыслить прошлое и поделитьс…4857 tokens truncated…АКТИВИРОВАННЫЙ КАНАЛ</span><b>${channel.gates[0]}–${channel.gates[1]}</b><p>Связывает центры ${centerMeta[a][0]} и ${centerMeta[b][0]}.</p><p>${escapeHtml(gateSources.join('. '))}.</p>`:`<span>КАНАЛ НЕ СОБРАН</span><b>${centerMeta[a][0]} ↔ ${centerMeta[b][0]}</b><p>Для полного канала нужны оба ворота: ${gates.join(' и ')}. ${escapeHtml(gateSources.join('. '))}.</p>`;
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
