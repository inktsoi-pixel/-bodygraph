export function localBirthToUtc(dateText, timeText, timeZone) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText) || !/^\d{2}:\d{2}$/.test(timeText)) throw new TypeError('Укажи корректные дату и время рождения.');
  const [y,m,d] = dateText.split('-').map(Number);
  const [hh,mm] = timeText.split(':').map(Number);
  const calendarCheck = new Date(Date.UTC(y,m-1,d,hh,mm));
  if (calendarCheck.getUTCFullYear()!==y || calendarCheck.getUTCMonth()!==m-1 || calendarCheck.getUTCDate()!==d || hh>23 || mm>59) throw new RangeError('Дата или время рождения указаны некорректно.');
  const desired = Date.UTC(y,m-1,d,hh,mm);
  const partsAt = instant => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(instant));
    return Object.fromEntries(parts.map(p => [p.type,p.value]));
  };
  let guess = desired;
  for (let i=0;i<4;i++) {
    const p = partsAt(guess);
    const represented = Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);
    guess += desired - represented;
  }
  const p = partsAt(guess);
  if (+p.year!==y || +p.month!==m || +p.day!==d || +p.hour!==hh || +p.minute!==mm) {
    throw new Error('Это местное время неоднозначно или не существовало из-за перевода часов. Нужна ручная проверка времени рождения.');
  }
  return new Date(guess);
}

