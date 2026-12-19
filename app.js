const form = document.querySelector('#birth-form');
const centerDescriptions = {
  'Голова': 'Вопросы, вдохновение и ментальное давление. Не каждая мысль требует немедленного ответа — иногда это просто шум на входе.',
  'Аджна': 'Концепции, убеждения и способы осмысления. Уверенность в своей версии мира ещё не делает её единственно верной.',
  'Горло': 'Выражение и проявление. Желание быть услышанным понятно, но не каждую паузу нужно срочно заполнять словами.',
  'G-центр': 'В символике Human Design связан с идентичностью, направлением и любовью. Не превращай поиск себя в бесконечный ремонт личности.',
  'Эго': 'Воля, обещания и материальная ценность. Сказать «я сделаю» легко; полезнее честно оценить, что ты действительно готов потянуть.',
  'Солнечное сплетение': 'Эмоции и эмоциональные волны. Сильное чувство — реальное переживание, но не всегда надёжный компас для решения прямо сейчас.',
  'Сакрал': 'Жизненная энергия и отклик. Важно различать устойчивое «да» и импульс согласиться, чтобы никого не разочаровать.',
  'Селезёнка': 'Интуиция, телесное ощущение безопасности и инстинкт. Не стоит романтизировать тревогу, называя её интуицией.',
  'Корень': 'Давление, стресс и импульс двигаться. Срочность не всегда означает важность — иногда это просто внутренний дедлайн без причины.'
};
document.querySelectorAll('[data-center]').forEach((button) => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-center]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
    button.setAttribute('aria-pressed', 'true');
    const name = button.dataset.center;
    document.querySelector('#center-info').innerHTML =
      `<span class="info-kicker">ЦЕНТР · ОБЗОР</span><strong>${name}</strong><p>${centerDescriptions[name]}</p>`;
  });
});

document.querySelectorAll('[data-principle]').forEach((button) => {
  button.addEventListener('click', () => {
    const [title, description] = button.dataset.principle.split('|');
    const panel = document.querySelector('#principle-detail');
    panel.innerHTML = `<strong>${title}</strong>${description}`;
    panel.hidden = false;
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const date = document.querySelector('#date').value;
  const time = document.querySelector('#time').value;
  const place = document.querySelector('#place').value.trim();
  const notice = document.querySelector('#notice');
  if (!date || !time || !place) return;
  notice.textContent = `Данные введены: ${date}, ${time}, ${place}. Интерфейс пока не выполняет настоящий расчёт — расчётное ядро ещё предстоит подключить. Мы не станем подменять его выдуманным результатом.`;
});

// Calculation module is available as engine/bodygraph-core.js.
// It intentionally accepts astronomical longitudes rather than guessing them from birth data.
