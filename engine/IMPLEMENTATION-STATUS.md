# BODYGRAPH — инженерный аудит и критерии выпуска

Дата аудита: 2026-12-19

## Что проверено в репозитории

- 64 уникальных ворот, 36 уникальных каналов и таблица 9 центров присутствуют.
- Ворота/линии вычисляются из тропической долготы; старт колеса 302° (2° Водолея), сектор ворот 5°37′30″, линия 56′15″.
- Для Земли и Южного узла используются противоположные долготы Солнца и Северного узла.
- Design Moment ищется численно по условию отставания солнечной тропической долготы на 88°, а не вычитанием фиксированного числа дней.
- Профиль берётся из линий Personality Sun и Design Sun.
- Текущие тесты: 9/9 проходят (`npm test`). Это тесты логики и синтетического решателя, а НЕ доказательство астрономической точности.

## Критические ограничения — не скрывать от посетителя

1. В рабочей среде пакета не установлена `astronomy-engine`, а `npm install` в среде разработки не завершился из-за сетевого тайм-аута. Поэтому фактический провайдер эфемерид не подключён и его координаты не тестировались.
2. Нужен единый явно выбранный стандарт координат: геоцентрические тропические эклиптические долготы, единая эпоха/эклиптика даты и согласованная обработка аберрации/нутации. Нельзя смешивать apparent и astrometric координаты между телами или между натальным Солнцем и поиском Design Moment.
3. Требуется явное решение по лунному узлу: средний или истинный. Разные калькуляторы могут выбирать разные варианты; переключение способно менять ворота/линии. До проверки контрольных карт режим узла должен быть видимым в метаданных результата.
4. Исторический перевод местного времени в UTC должен учитывать IANA tzdb, DST, изменения административных границ и неоднозначное/несуществующее локальное время. Геокодирование города должно возвращать координаты и IANA timezone; одного названия города недостаточно.
5. Неизвестное или приблизительное время рождения не должно превращаться в точную карту. Для неоднозначного времени интерфейс должен просить уточнение или показывать диапазон возможных результатов.
6. Текущая схема на главной — декоративный прототип. Она не отображает рассчитанные центры/каналы.

## Астрономический провайдер

Кандидат `astronomy-engine` имеет JS/TS API для геоцентрических векторов, эклиптической долготы и apparent Sun position; пакет работает в браузере и Node.js и опубликован на npm. Ссылка и API: https://www.npmjs.com/package/astronomy-engine и https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md.

Но одна только поддержка планет не закрывает задачу: лунный узел, согласованность систем координат и эталонная валидация должны быть отдельно решены. Нельзя объявлять пакет production-ready лишь потому, что импортируется библиотека.

## Обязательный release gate

Публичный расчёт включается только после выполнения ВСЕХ пунктов:

- [ ] Зафиксирована версия эфемеридной библиотеки и её лицензия.
- [ ] Зафиксирован вариант узла (true/mean) и способ его расчёта.
- [ ] Есть минимум 20 контрольных наборов: UTC, географическое место, положения планет, Design Moment, 26 активаций и итоговые ворота/линии.
- [ ] Контрольные карты сверены с двумя независимыми реализациями; расхождения разобраны, а не усреднены.
- [ ] Отдельно проверены даты до/после переходов DST, исторические изменения UTC offset, високосные годы и смена знака долготы на границе 0/360°.
- [ ] Проверены граничные значения всех 64 ворот и шести линий.
- [ ] Проверены все варианты авторитета, типов, профиля, определённости, инкарнационного креста.
- [ ] UI показывает метод расчёта, точность исходного времени и предупреждение о символическом, ненаучном характере Human Design.

## Что нельзя выдавать за готовое сейчас

Color/Tone/Base, переменные/стрелки, крест инкарнации, полная классификация авторитета/определённости, локализация города, историческая timezone и реальный SVG из активаций пока не реализованы полностью. В частности, тип/авторитет из текущего `buildBodygraph` — предварительная классификация; до независимых тестов она не должна считаться окончательной.

## Публичные основы для проверки терминологии

- Jovian Archive: словарь Human Design, определение канала как пары активированных ворот: https://jovianarchive.com/pages/human-design-dictionary
- Astronomy Engine JS API: https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md
- IANA Time Zone Database: https://www.iana.org/time-zones

## Browser calculation integration (experimental alpha)

The birth form now calls `engine/birth-calculation.js` instead of displaying the former placeholder. It geocodes the entered place with Nominatim, requests an IANA timezone from timeapi.io using coordinates, converts the historical local wall time to UTC with the browser's IANA timezone database, calculates planetary longitudes with the pinned Astronomy Engine 2.1.19 ESM build, solves the 88-degree solar Design Moment, and renders 26 activations plus the preliminary chart summary.

Important limitations remain: the ephemeris package is loaded from esm.sh at runtime (internet/CDN required); geocoding and timezone lookup require external services; mean lunar node is used and is explicitly labelled; the existing channel topology and type/authority rules have not been independently validated against authoritative Human Design reference charts. This is an experimental end-to-end calculation path, NOT a production-verified Human Design calculator. Do not market the output as authoritative until the release checklist is satisfied.
