/*
 * LIL NASTY · НОЧНОЙ ЭФИР
 * Весь контент сайта живёт здесь.
 *
 * Как поменять игру: измени name / desc / steamId (или asset) / tags ниже.
 * Как добавить игру: скопируй строку вида { ... } в нужный канал.
 * Например: { name: 'Название', steamId: '123456', desc: 'Чем зацепила.', tags: ['story', 'calm', 'short'] },
 * Как поменять цвет канала: color (основной) и ink (текст на нём).
 * Локальные картинки лежат в assets/games/<steamId>-hero.webp и <steamId>-poster.webp.
 * Их можно не готовить заранее: без локальных файлов сайт сам возьмёт арт со Steam
 * (нужен интернет). Для полной офлайн-работы положи файлы в assets/games/.
 *
 * Если у игры нет Steam:
 *   { name: 'Grand Theft Auto VI', asset: 'gta6', url: 'https://www.rockstargames.com/VI/', linkLabel: 'Сайт Rockstar', desc: '...', tags: [...] }
 * asset — общее имя файлов арта (<asset>-hero.webp и <asset>-poster.webp);
 * url / linkLabel — необязательная кнопка со ссылкой (если url нет — кнопки не будет).
 *
 * tags — теги для «Подбора по настроению». У каждого варианта ответа в quiz есть
 * веса этих тегов. Чем больше совпало — тем выше игру оценит подбор.
 * Необязательный requireAny у ответа (массив тегов) жёстко ограничивает выбор:
 * например, для «смеха и абсурда» рассматриваются только игры с funny / absurd / whimsical.
 * Популярные теги: story, calm, short, medium, long, cozy, order, decorate, tactile,
 * create, puzzle, mystery, detective, funny, absurd, whimsical, occult, dark, tension,
 * ocean, explore, survival, fantasy, magic, openworld, action, choice, management,
 * build, strategy, nofail, music, emotional, adventure, simbuild, epic.
 * Если у новой игры не добавить tags — она всё равно сможет выиграть за счёт тега канала,
 * но с 4–6 тегами шансы точнее.
 */
window.NIGHT_SHOW = {
  channels: [
    {
      id: 'cozy',
      num: '01',
      name: 'Уют',
      en: 'COZY CORNER',
      tagline: 'уют на пару вечеров',
      color: '#FF6699',
      ink: '#2B0A17',
      games: [
        { name: 'Spiritfarer', steamId: '972660', desc: 'Уютнейшая игра о путешествии и помощи духам. Мастхэв!', tags: ['story', 'emotional', 'calm', 'tactile', 'management', 'medium'] },
        { name: 'Coffee Talk', steamId: '914800', desc: 'Вари напитки и слушай истории гостей в альтернативном Нью-Йорке.', tags: ['story', 'calm', 'short', 'emotional'] },
        { name: 'A Little to the Left', steamId: '1629520', desc: 'Головоломка: раскладывай предметы по коробочкам и следи за котом.', tags: ['puzzle', 'order', 'calm', 'short', 'nofail', 'tactile'] },
        { name: 'Wylde Flowers', steamId: '1896700', desc: 'Симулятор с магией и уютом. Любимая игра 2023.', tags: ['story', 'magic', 'calm', 'long', 'emotional'] },
        { name: 'Unpacking', steamId: '1135690', desc: 'Раскладывай вещи и наблюдай за взрослением персонажа.', tags: ['order', 'story', 'calm', 'short', 'nofail', 'tactile'] },
        { name: 'Lost in Play', steamId: '1328840', desc: 'Приключение в стиле мультфильмов с забавными головоломками.', tags: ['puzzle', 'whimsical', 'funny', 'calm', 'short'] },
        { name: 'Strange Horticulture', steamId: '1574580', desc: 'Мистика, растения и уютный детектив.', tags: ['mystery', 'puzzle', 'occult', 'calm', 'detective', 'medium'] },
        { name: 'Mixtape', steamId: '2582320', desc: 'Плейлист из воспоминаний: три друга, последняя ночь вместе и музыка целого поколения.', tags: ['story', 'music', 'emotional', 'short'] },
        { name: 'Wax Heads', steamId: '2769240', desc: 'Уютный панк-симулятор магазина пластинок: помогай покупателям, подбирай музыку и раскрывай музыкальные тайны.', tags: ['music', 'management', 'funny', 'story', 'short'] },
        { name: 'Dressmaker', steamId: '4019220', desc: 'Симулятор швеи: выбирай ткань, крои выкройку и собирай платье мечты.', tags: ['create', 'tactile', 'calm', 'short'] },
        { name: 'Whisper of the House', steamId: '2589500', desc: 'Уютный симулятор порядка: разбирай комнаты, помогай жителям и находи маленькие истории.', tags: ['order', 'decorate', 'calm', 'tactile', 'story', 'medium'] },
        { name: 'Hozy', steamId: '3326230', desc: 'Убирай, крась и обставляй заброшенные дома — без таймеров и стресса.', tags: ['order', 'decorate', 'calm', 'tactile', 'create', 'medium'] }
      ]
    },
    {
      id: 'adventure',
      num: '02',
      name: 'Приключения',
      en: 'ADVENTURE TIME',
      tagline: 'детективы и point-and-click',
      color: '#CC66CC',
      ink: '#260B26',
      games: [
        { name: 'Tangle Tower', steamId: '359510', desc: 'Детектив с харизматичными героями и странными уликами.', tags: ['mystery', 'detective', 'puzzle', 'funny', 'short', 'story'] },
        { name: 'Gibbous: A Cthulhu Adventure', steamId: '914020', desc: 'Point-and-click с юмором и лавкрафтовщиной.', tags: ['mystery', 'occult', 'funny', 'story', 'medium', 'puzzle'] },
        { name: 'Dave the Diver', steamId: '1868140', desc: 'Дайвинг + суши-ресторан — невероятно залипательно.', tags: ['ocean', 'management', 'funny', 'medium', 'explore'] },
        { name: 'Dredge', steamId: '1562430', desc: 'Рыбалка + мистика, дерзкая атмосфера.', tags: ['ocean', 'dark', 'mystery', 'tension', 'medium', 'explore'] },
        { name: 'Deponia', steamId: '214340', desc: 'Классический point-and-click с абсурдным юмором.', tags: ['funny', 'absurd', 'story', 'medium'] },
        { name: 'Subnautica', steamId: '264710', desc: 'Океанский хоррор с исследованием и крафтом.', tags: ['ocean', 'explore', 'survival', 'tension', 'long', 'epic'] }
      ]
    },
    {
      id: 'simbuild',
      num: '03',
      name: 'Симуляторы',
      en: 'SIM & BUILD',
      tagline: 'симуляторы и строительство',
      color: '#00CC99',
      ink: '#03261E',
      games: [
        { name: 'House Flipper', steamId: '613100', desc: 'Ремонтируй и продавай дома — релакс.', tags: ['order', 'decorate', 'create', 'tactile', 'medium', 'calm'] },
        { name: 'PowerWash Simulator', steamId: '1290000', desc: 'Мойка поверхностей — успокаивает.', tags: ['order', 'tactile', 'calm', 'nofail', 'medium'] },
        { name: 'Gas Station Simulator', steamId: '1149620', desc: 'Управляй заправкой в пустыне.', tags: ['management', 'build', 'order', 'tactile', 'medium'] },
        { name: 'Jurassic World Evolution 2', steamId: '1244460', desc: 'Строй парк динозавров — мечта детства.', tags: ['management', 'build', 'strategy', 'long', 'create', 'epic'] },
        { name: 'Park Beyond', steamId: '1368130', desc: 'Создай невозможные аттракционы в симуляторе парка.', tags: ['create', 'build', 'management', 'funny', 'medium'] }
      ]
    },
    {
      id: 'epic',
      num: '04',
      name: 'Эпик',
      en: 'EPIC JOURNEYS',
      tagline: 'RPG на миллион часов',
      color: '#FFCC00',
      ink: '#2B2100',
      games: [
        { name: 'The Witcher 3: Wild Hunt', steamId: '292030', desc: 'Эпичное фэнтези, которое нужно пройти каждому.', tags: ['story', 'fantasy', 'magic', 'dark', 'openworld', 'action', 'long', 'choice'] },
        { name: 'Baldur’s Gate 3', steamId: '1086940', desc: 'РПГ года, безграничная свобода и невероятная глубина.', tags: ['story', 'fantasy', 'choice', 'strategy', 'long', 'magic', 'epic'] },
        { name: 'Hogwarts Legacy', steamId: '990080', desc: 'Открой Хогвартс и исполни мечту.', tags: ['magic', 'fantasy', 'explore', 'openworld', 'story', 'medium'] },
        { name: 'Grand Theft Auto VI', asset: 'gta6', url: 'https://www.rockstargames.com/VI/', linkLabel: 'Сайт Rockstar', desc: 'Вайс-Сити, Джейсон и Лусия, пальмы, закаты и очень большие неприятности.', tags: ['story', 'action', 'openworld', 'long', 'explore', 'tension'] },
        { name: 'Dispatch', steamId: '2592160', desc: 'Супергеройская комедия на рабочем месте: управляй командой героев, отправляй их на вызовы и разбирайся с офисной политикой.', tags: ['story', 'choice', 'funny', 'action', 'medium'] }
      ]
    }
  ],

  quiz: [
    {
      question: 'Какое у тебя сейчас настроение?',
      options: [
        { text: 'Хочется тепла, пледа и обнимашек', tags: { cozy: 3, calm: 2, order: 1, decorate: 1, story: 1, tactile: 1 } },
        { text: 'Хочется загадок и странных историй', tags: { adventure: 2, mystery: 3, occult: 1, story: 1, puzzle: 1 } },
        { text: 'Хочу что-то делать руками: чинить, строить, разбирать', tags: { simbuild: 3, order: 2, create: 1, tactile: 1, build: 1 } },
        { text: 'Хочу большого приключения и чтобы дух захватило', tags: { epic: 2, adventure: 1, action: 1, openworld: 1, story: 1 } }
      ]
    },
    {
      question: 'Что тебе нужнее всего от игры сегодня?',
      options: [
        { text: 'Успокоиться и выдохнуть', tags: { calm: 3, nofail: 2, tactile: 1, order: 1, music: 2 } },
        { text: 'Узнать, что будет дальше', tags: { story: 3, mystery: 1, choice: 1, emotional: 1 } },
        { text: 'Почувствовать, что день прошёл не зря', tags: { order: 2, create: 2, build: 1, management: 1 } },
        { text: 'Сбежать в другой мир', tags: { explore: 2, openworld: 2, fantasy: 1, magic: 1, ocean: 1 } }
      ]
    },
    {
      question: 'Сколько у тебя времени на вечер?',
      options: [
        { text: 'Полчасика, максимум час', tags: { short: 3, calm: 1 } },
        { text: 'Пара часов — можно с головой', tags: { medium: 2, story: 1 } },
        { text: 'Весь вечер, и ещё останется', tags: { long: 2, explore: 1, build: 1 } },
        { text: 'Это заплыв на выходные — можно и на 50+ часов', tags: { long: 3, openworld: 1, management: 1, story: 1 } }
      ]
    },
    {
      question: 'Чем хочется заняться?',
      options: [
        { text: 'Накрыть уютный уголок: расставить, украсить, навести красоту', tags: { decorate: 3, order: 2, create: 1, tactile: 1, calm: 1 } },
        { text: 'Разгадывать загадки, расследовать, собирать улики', tags: { puzzle: 2, detective: 2, mystery: 2, story: 1 } },
        { text: 'Строить, управлять, приумножать', tags: { build: 2, management: 3, strategy: 1, create: 1 } },
        { text: 'Идти по сюжету, принимать решения, действовать', tags: { story: 2, choice: 2, action: 1, explore: 1 } },
        { text: 'Погрузиться в чужую историю под хороший саундтрек', tags: { story: 2, music: 3, emotional: 2 } }
      ]
    },
    {
      question: 'В какой мир хочется перенестись?',
      options: [
        { text: 'Тёплые комнаты, лампы, пледы и тишина', tags: { cozy: 2, calm: 2, order: 1, decorate: 1, tactile: 1 } },
        { text: 'Туманные улицы, старые тайны, странные растения', tags: { mystery: 3, occult: 2, dark: 1, detective: 1, puzzle: 1 } },
        { text: 'Море, пальмы, приключения и немного опасности', tags: { ocean: 3, explore: 2, tension: 1, action: 1, survival: 1, openworld: 1 } },
        { text: 'Магия, драконы, большие города и большие ставки', tags: { fantasy: 2, magic: 2, epic: 2, openworld: 1, story: 1, action: 1 } }
      ]
    },
    {
      question: 'Какой уровень напряжения ты выдержишь?',
      options: [
        { text: 'Никакого стресса — только отдых', tags: { nofail: 3, calm: 3, tactile: 1, cozy: 1 } },
        { text: 'Немного интриги и щепотка тревоги', tags: { mystery: 2, tension: 1, dark: 1, occult: 1, story: 1 } },
        { text: 'Хочу подумать и постратегировать', tags: { puzzle: 2, strategy: 2, choice: 1, management: 1 } },
        { text: 'Готова к эпику и серьёзным решениям', tags: { epic: 2, choice: 2, long: 1, action: 1, dark: 1, story: 1 } }
      ]
    },
    {
      question: 'Какие эмоции хочется унести с собой?',
      options: [
        { text: 'Тихое тепло и чувство, что всё будет хорошо', tags: { calm: 2, emotional: 1, story: 1, cozy: 1, tactile: 1, music: 1 } },
        { text: 'Смех, абсурд и «что вообще происходит?»', tags: { funny: 4, absurd: 3, whimsical: 2, story: 1 }, requireAny: ['funny', 'absurd', 'whimsical'] },
        { text: 'Мурашки, тайна и холодок по спине', tags: { mystery: 2, occult: 2, dark: 1, tension: 1, detective: 1 }, requireAny: ['mystery', 'occult', 'dark', 'tension', 'detective'] },
        { text: 'Восторг, масштаб и «я справилась!»', tags: { epic: 2, action: 1, openworld: 1, long: 1, choice: 1, story: 1 }, requireAny: ['epic', 'action', 'openworld'] }
      ]
    }
  ]
};
