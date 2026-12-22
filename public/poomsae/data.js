// Мәтіндер: [қазақша, орысша, ағылшынша]
export const LANGS = [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']];

export const UI = {
  forms: ['Пумсе', 'Пумсэ', 'Poomsae'], tech: ['Техникалар', 'Техники', 'Techniques'], set: ['Баптаулар', 'Настройки', 'Settings'],
  color: ['Түрлі-түсті белбеу', 'Цветной пояс', 'Colour belts'], black: ['Қара белбеу', 'Чёрный пояс', 'Black belt'],
  start: ['Taegeuk 1 бастау', 'Начать Taegeuk 1', 'Start Taegeuk 1'],
  learnedOf: ['17 форманың {n} үйренілді', 'Выучено {n} из 17 форм', '{n} of 17 forms learned'],
  level: ['Деңгейі', 'Уровень', 'Level'], moves: ['Қозғалыс', 'Движения', 'Movements'], path: ['Жүру сызбасы', 'Схема', 'Floor pattern'],
  gup: ['{n}-гып', '{n}-й гып', '{n} gup'], dan: ['{n}-дан', '{n}-й дан', '{n} dan'],
  steps: ['Қадамдар', 'Шаги', 'Steps'], play: ['Жаттығуды бастау', 'Начать тренировку', 'Start practice'], watch: ['Видеоны көру', 'Смотреть видео', 'Watch video'],
  learn: ['Үйрендім деп белгілеу', 'Отметить как выученную', 'Mark as learned'], learned: ['Үйрендім', 'Выучено', 'Learned'],
  soon: ['Қадамдық 3D сабақ дайындалып жатыр', 'Пошаговый 3D-урок готовится', 'The step-by-step 3D lesson is on its way'],
  soonText: ['Әзірге форманың мағынасы мен жүру сызбасын оқып шығыңыз.', 'Пока изучите смысл формы и схему движения.', 'For now, read about its meaning and floor pattern.'],
  back: ['Артқа', 'Назад', 'Back'], prev: ['Алдыңғы қадам', 'Предыдущий шаг', 'Previous step'], next: ['Келесі қадам', 'Следующий шаг', 'Next step'],
  pp: ['Ойнату / тоқтату', 'Пуск / пауза', 'Play / pause'], loop: ['Қайталау', 'Повтор', 'Repeat'], step: ['Қадамдап', 'По шагам', 'Step mode'],
  voice: ['Дауыс', 'Голос', 'Voice'], speed: ['Қарқын', 'Скорость', 'Speed'], view: ['Көрініс', 'Ракурс', 'View'],
  front: ['Алдынан', 'Спереди', 'Front'], behind: ['Артынан', 'Сзади', 'Behind'], side: ['Бүйірінен', 'Сбоку', 'Side'], off: ['Өшірулі', 'Выкл', 'Off'],
  drag: ['Айналдыру үшін саусақпен сырғытыңыз', 'Проведите пальцем, чтобы повернуть', 'Drag to look around'],
  lang: ['Қосымша тілі', 'Язык приложения', 'App language'], capt: ['Техника атауы', 'Названия техник', 'Technique captions'],
  captText: ['Жаттығу кезінде атауын экранда көрсету', 'Показывать название во время тренировки', 'Show the name on screen during practice'],
  install: ['Телефонға орнату', 'Установить на телефон', 'Install on your phone'],
  ios: ['iPhone: Safari-де ашып, «Бөлісу» батырмасын, сосын «Басты экранға» дегенді басыңыз.', 'iPhone: откройте в Safari, нажмите «Поделиться», затем «На экран „Домой“».', 'iPhone: open in Safari, tap Share, then Add to Home Screen.'],
  android: ['Android: Chrome мәзірін (⋮) ашып, «Басты экранға қосу» дегенді басыңыз.', 'Android: откройте меню Chrome (⋮) и нажмите «Добавить на главный экран».', 'Android: open the Chrome menu (⋮) and tap Add to Home screen.'],
  about: ['Қосымша туралы', 'О приложении', 'About'],
  aboutText: ['Hwarang Taekwondo Club спортшыларына арналған. Тіркелу мен пароль жоқ. Үйренген формаларыңыз тек осы телефонда сақталады.', 'Для спортсменов Hwarang Taekwondo Club. Без регистрации и паролей. Отметки о выученных формах хранятся только на этом телефоне.', 'Made for the athletes of Hwarang Taekwondo Club. No sign-up, no passwords. Your progress stays on this phone.'],
  beltNote: ['Белбеу түстері клубқа қарай өзгеше болуы мүмкін.', 'Цвета поясов могут отличаться в разных клубах.', 'Belt colours can differ between clubs.'],
  reset: ['Прогресті тазарту', 'Сбросить прогресс', 'Clear progress'], resetSure: ['Растау: бәрін тазарту', 'Подтвердить сброс', 'Tap again to clear all'],
  noVoice: ['Бұл телефонда қазақша дауыс жоқ', 'На этом устройстве нет русского голоса', 'No English voice on this device'],
  no3d: ['Бұл құрылғы 3D көрсете алмайды', 'Это устройство не поддерживает 3D', 'This device cannot show 3D'],
  three: ['3D қадамдап үйрену', 'Учить по шагам в 3D', 'Learn step by step in 3D'], onyt: ['YouTube-та көру', 'Смотреть на YouTube', 'Watch on YouTube'],
  video: ['Видео', 'Видео', 'Video'], vidErr: ['Видео ашылмады', 'Видео не открылось', 'The video did not load'],
  leftLeg: ['Сол аяқ', 'Левая нога', 'Left leg'], rightLeg: ['Оң аяқ', 'Правая нога', 'Right leg'],
  leftHand: ['Сол қол', 'Левая рука', 'Left hand'], rightHand: ['Оң қол', 'Правая рука', 'Right hand'],
  turnL: ['Солға {n}° бұрылу', 'Поворот влево на {n}°', 'Turn left {n}°'], turnR: ['Оңға {n}° бұрылу', 'Поворот вправо на {n}°', 'Turn right {n}°'],
  fwd: ['Алға қадам', 'Шаг вперёд', 'Step forward'], stay: ['Орнында', 'На месте', 'On the spot'],
  frontL: ['сол аяқ алда', 'левая нога впереди', 'left foot in front'], frontR: ['оң аяқ алда', 'правая нога впереди', 'right foot in front'],
};

// Тұрыстар
export const STANCES = {
  naranhi: ['Naranhi-seogi', '나란히서기', ['Параллель тұрыс', 'Параллельная стойка', 'Parallel stance']],
  apseogi: ['Ap-seogi', '앞서기', ['Қысқа алдыңғы тұрыс', 'Короткая передняя стойка', 'Walking stance']],
  apgubi: ['Ap-gubi', '앞굽이', ['Ұзын алдыңғы тұрыс', 'Длинная передняя стойка', 'Long front stance']],
  juchum: ['Juchum-seogi', '주춤서기', ['Шабандоз тұрысы', 'Стойка всадника', 'Riding stance']],
  dwitgubi: ['Dwit-gubi', '뒷굽이', ['Артқы тұрыс', 'Задняя стойка', 'Back stance']],
  beom: ['Beom-seogi', '범서기', ['Жолбарыс тұрысы', 'Стойка тигра', 'Tiger stance']],
};
// Қимылдар
export const MOVES = {
  junbi: ['Gibon-junbi', '기본준비', ['Негізгі дайындық тұрысы', 'Основная исходная стойка', 'Basic ready stance']],
  baro: ['Baro', '바로', ['Бастапқы қалыпқа қайту', 'Возврат в исходное положение', 'Return to ready']],
  arae: ['Arae-makgi', '아래막기', ['Төменгі блок', 'Нижний блок', 'Low block']],
  an: ['Momtong-an-makgi', '몸통안막기', ['Ортаңғы ішке блок', 'Средний блок внутрь', 'Middle inward block']],
  bakkat: ['Momtong-bakkat-makgi', '몸통바깥막기', ['Ортаңғы сыртқа блок', 'Средний блок наружу', 'Middle outward block']],
  eolgul: ['Eolgul-makgi', '얼굴막기', ['Жоғарғы блок', 'Верхний блок', 'High block']],
  bandae: ['Momtong-bandae-jireugi', '몸통반대지르기', ['Аттас қолмен ортаңғы соққы', 'Средний удар одноимённой рукой', 'Middle punch, front-foot side']],
  baroji: ['Momtong-baro-jireugi', '몸통바로지르기', ['Қарама-қарсы қолмен ортаңғы соққы', 'Средний удар разноимённой рукой', 'Middle reverse punch']],
  olgulji: ['Eolgul-jireugi', '얼굴지르기', ['Жоғарғы соққы', 'Верхний удар кулаком', 'High punch']],
  chagi: ['Ap-chagi', '앞차기', ['Алға тебу', 'Прямой удар ногой', 'Front kick']],
  chaji: ['Ap-chagi, momtong-bandae-jireugi', '앞차기, 몸통반대지르기', ['Алға тебу, сосын аттас қолмен соққы', 'Прямой удар ногой, затем удар одноимённой рукой', 'Front kick, then front-side punch']],
};

// s(бұрылу°, жылжитын аяқ, алдыңғы аяқ, тұрыс, қимыл, қол, kihap)
const s = (turn, foot, front, stance, move, hand, kihap) => ({ turn, foot, front, stance, move, hand, kihap });
const T1 = [
  s(90, 'L', 'L', 'apseogi', 'arae', 'L'), s(0, 'R', 'R', 'apseogi', 'bandae', 'R'),
  s(-180, 'R', 'R', 'apseogi', 'arae', 'R'), s(0, 'L', 'L', 'apseogi', 'bandae', 'L'),
  s(90, 'L', 'L', 'apgubi', 'arae', 'L'), s(0, null, 'L', 'apgubi', 'baroji', 'R'),
  s(-90, 'R', 'R', 'apseogi', 'an', 'L'), s(0, 'L', 'L', 'apseogi', 'baroji', 'R'),
  s(180, 'L', 'L', 'apseogi', 'an', 'R'), s(0, 'R', 'R', 'apseogi', 'baroji', 'L'),
  s(-90, 'R', 'R', 'apgubi', 'arae', 'R'), s(0, null, 'R', 'apgubi', 'baroji', 'L'),
  s(90, 'L', 'L', 'apseogi', 'eolgul', 'L'), s(0, 'R', 'R', 'apseogi', 'chaji', 'R'),
  s(-180, 'R', 'R', 'apseogi', 'eolgul', 'R'), s(0, 'L', 'L', 'apseogi', 'chaji', 'L'),
  s(-90, 'L', 'L', 'apgubi', 'arae', 'L'), s(0, 'R', 'R', 'apgubi', 'bandae', 'R', true),
  s(180, 'L', null, 'naranhi', 'baro', null),
];

// Жүру сызбасы (0..40 тор)
const L = { wang: 'M8 8H32M8 20H32M8 32H32M20 8V32', sa: 'M6 16H34M10 33H30M20 6V33', san: 'M8 14V33H32V14M20 6V33', gong: 'M8 8H32M8 32H32M20 8V32', il: 'M6 20H34', sip: 'M6 20H34M20 6V34', o: 'M6 30H34M20 10V30', u: 'M6 10H34M20 10V30', su: 'M20 5V35M7 14H16Q14 26 6 31M33 11L23 18Q26 27 35 32' };

const tg = (n, name, ko, tri, el, bars, text, steps) => ({ id: 'taegeuk-' + n, n, group: 'color', name, ko, gup: 9 - n, bars, path: L.wang, sub: el.map(e => `${tri} · ${e}`), text, steps, count: steps && 18 });
const dn = (n, id, name, ko, path, sub, text) => ({ id, n, group: 'black', name, ko, dan: n, path, sub, text });

export const FORMS = [
  tg(1, 'Il Jang', '일장', 'Keon', ['Аспан', 'Небо', 'Heaven'], '111', ['Аспан мен жарықтың, бәрінің бастауының белгісі. Әр спортшы үйренетін алғашқы форма: қарапайым қимылдар, қысқа алдыңғы тұрыс және таза бағыт.', 'Символ неба и света, начала всего. Первая форма каждого ученика: простые движения, короткая передняя стойка и чёткие направления.', 'The sign of heaven and light, the beginning of all things. Every student’s first form: simple movements, a walking stance and clean directions.'], T1),
  tg(2, 'I Jang', '이장', 'Tae', ['Көл', 'Озеро', 'Lake'], '011', ['Көл сырттай тынық, ішінен берік. Қимыл жұмсақ басталып, нық аяқталады.', 'Озеро спокойно снаружи и твёрдо внутри. Движения начинаются мягко и заканчиваются уверенно.', 'A lake is calm outside and firm within. Movements begin softly and finish with resolve.']),
  tg(3, 'Sam Jang', '삼장', 'Ri', ['От', 'Огонь', 'Fire'], '101', ['От сияды: ыстық, жарық, екпінді. Соққылар бірінен соң бірі тез орындалады.', 'Как огонь: горячая, яркая, порывистая. Удары быстро следуют один за другим.', 'Like fire: hot, bright and full of energy. Strikes follow one another quickly.']),
  tg(4, 'Sa Jang', '사장', 'Jin', ['Найзағай', 'Гром', 'Thunder'], '001', ['Найзағай қорқыныш әкеледі, ал форма қауіп алдында сабырлы әрі батыл болуға үйретеді.', 'Гром пугает, а форма учит сохранять спокойствие и смелость перед опасностью.', 'Thunder brings fear; this form teaches calm and courage in the face of danger.']),
  tg(5, 'O Jang', '오장', 'Seon', ['Жел', 'Ветер', 'Wind'], '110', ['Жел бірде баяу, бірде дауылдай. Форма да жұмсақтық пен қуатты кезектестіреді.', 'Ветер бывает лёгким и ураганным. Форма так же чередует мягкость и мощь.', 'Wind can be a breeze or a storm. The form alternates gentleness and power in the same way.']),
  tg(6, 'Yuk Jang', '육장', 'Gam', ['Су', 'Вода', 'Water'], '010', ['Су ешқашан тоқтамайды, пішінін өзгертсе де, өзгермейді. Қимылдар үзіліссіз ағады.', 'Вода не останавливается и остаётся собой в любой форме. Движения текут без остановок.', 'Water never stops and stays itself in any shape. The movements flow without a break.']),
  tg(7, 'Chil Jang', '칠장', 'Gan', ['Тау', 'Гора', 'Mountain'], '100', ['Тау қозғалмайды. Форма қай кезде жылжып, қай кезде нық тұру керегін үйретеді.', 'Гора неподвижна. Форма учит, когда двигаться, а когда стоять твёрдо.', 'A mountain does not move. The form teaches when to go and when to stand firm.']),
  tg(8, 'Pal Jang', '팔장', 'Gon', ['Жер', 'Земля', 'Earth'], '000', ['Жер бәріне өмір береді. Түрлі-түсті белбеудің соңғы формасы, қара белбеуге апарар қадам.', 'Земля даёт жизнь всему. Последняя форма цветных поясов, шаг к чёрному.', 'Earth gives life to everything. The last colour-belt form and the step to black belt.']),
  dn(1, 'koryo', 'Koryo', '고려', L.sa, ['Корё әулеті, ғалым рухы', 'Династия Корё, дух учёного', 'Koryo dynasty, the scholar’s spirit'], ['Корё әулетінің атымен аталған. Сызбасы 士 таңбасы, ол білімді әрі рухы мықты адамды білдіреді.', 'Названа в честь династии Корё. Схема повторяет знак 士: образованный человек сильного духа.', 'Named after the Koryo dynasty. The floor pattern is the character 士, a learned person of strong spirit.']),
  dn(2, 'keumgang', 'Keumgang', '금강', L.san, ['Алмас, беріктік', 'Алмаз, твёрдость', 'Diamond, hardness'], ['Алмастай қатты, таудай орнықты. Сызбасы 山 (тау) таңбасы.', 'Твёрдая, как алмаз, устойчивая, как гора. Схема повторяет знак 山, «гора».', 'Hard as diamond, steady as a mountain. The floor pattern is 山, “mountain”.']),
  dn(3, 'taebaek', 'Taebaek', '태백', L.gong, ['Қасиетті тау', 'Священная гора', 'Sacred mountain'], ['Корей халқының аңызы басталатын қасиетті тауға арналған. Сызбасы 工 таңбасы.', 'Посвящена священной горе, с которой начинается легенда корейского народа. Схема: знак 工.', 'Dedicated to the sacred mountain where the Korean founding legend begins. The floor pattern is 工.']),
  dn(4, 'pyongwon', 'Pyongwon', '평원', L.il, ['Кең жазық', 'Широкая равнина', 'Vast plain'], ['Шексіз дала: өмірдің тірегі мен бейбітшілік. Сызбасы бір түзу сызық.', 'Бескрайняя равнина: опора жизни и мир. Схема: одна прямая линия.', 'The endless plain: the ground of life, and peace. The floor pattern is a single line.']),
  dn(5, 'shipjin', 'Shipjin', '십진', L.sip, ['Ұзақ өмірдің он белгісі', 'Десять символов долголетия', 'Ten symbols of long life'], ['Ұзақ өмірдің он белгісінен шыққан. Сызбасы 十 (он) таңбасы.', 'Происходит от десяти символов долголетия. Схема: знак 十, «десять».', 'Drawn from the ten symbols of longevity. The floor pattern is 十, “ten”.']),
  dn(6, 'jitae', 'Jitae', '지태', L.o, ['Жерде тұрып, аспанға қарау', 'Стоя на земле, смотреть в небо', 'Standing on earth, looking to the sky'], ['Екі аяғы жерде, көзі аспанда тұрған адам. Сызбасы ㅗ.', 'Человек, который стоит на земле и смотрит в небо. Схема: ㅗ.', 'A person standing on the ground and looking up to the sky. The floor pattern is ㅗ.']),
  dn(7, 'chonkwon', 'Chonkwon', '천권', L.u, ['Аспан күші', 'Небесная мощь', 'Power of the sky'], ['Аспанның ұлылығы мен шексіз күші. Сызбасы ㅜ, көктен түскен күш сияқты.', 'Величие и безграничная сила неба. Схема ㅜ, словно сила, сходящая с высоты.', 'The greatness and boundless power of the sky. The floor pattern is ㅜ, like force coming down from above.']),
  dn(8, 'hansu', 'Hansu', '한수', L.su, ['Су', 'Вода', 'Water'], ['Су тамшысы жиналып, мұхитқа айналады: жұмсақ, бірақ тоқтатуға келмейтін күш. Сызбасы 水 (су).', 'Капли собираются в океан: сила мягкая, но неудержимая. Схема: знак 水, «вода».', 'Drops gather into an ocean: a gentle force nothing can stop. The floor pattern is 水, “water”.']),
  dn(9, 'ilyeo', 'Ilyeo', '일여', null, ['Рух пен дененің бірлігі', 'Единство духа и тела', 'Oneness of mind and body'], ['Жаттығудың соңғы мақсаты: рух, дене және техника бір бүтінге айналады.', 'Конечная цель практики: дух, тело и техника становятся единым целым.', 'The final aim of practice: mind, body and technique become one.']),
];

const both = (stance, move, same = true) => [s(0, 'L', 'L', stance, move, same ? 'L' : 'R'), s(0, 'R', 'R', stance, move, same ? 'R' : 'L')];
const tq = (id, cat, base, text, steps, shot = 2) => ({ id: 't-' + id, cat, name: base[0], ko: base[1], sub: base[2], text, steps, shot });
export const CATS = { st: ['Тұрыстар', 'Стойки', 'Stances'], bl: ['Блоктар', 'Блоки', 'Blocks'], pu: ['Қол соққылары', 'Удары руками', 'Hand strikes'], ki: ['Тебу', 'Удары ногами', 'Kicks'] };
const S = STANCES, M = MOVES;
export const TECHS = [
  tq('naranhi', 'st', S.naranhi, ['Екі табан параллель, арасы бір табандай. Тізе түзу, салмақ екі аяққа тең.', 'Стопы параллельны на расстоянии одной стопы. Колени прямые, вес поровну.', 'Feet parallel, one foot-length apart. Knees straight, weight even.'], [s(0, null, null, 'naranhi', 'junbi', null)], 1),
  tq('ap-seogi', 'st', S.apseogi, ['Кәдімгі қадамдай қысқа. Екі тізе түзу, салмақ ортада, кеуде тік.', 'Длина обычного шага. Оба колена прямые, вес посередине, корпус прямой.', 'The length of a normal step. Both knees straight, weight centred, torso upright.'], both('apseogi', 'none')),
  tq('ap-gubi', 'st', S.apgubi, ['Ұзын әрі терең. Алдыңғы тізе бүгулі, артқы аяқ түзу, өкше жерден көтерілмейді.', 'Длинная и глубокая. Переднее колено согнуто, задняя нога прямая, пятка на полу.', 'Long and deep. Front knee bent, back leg straight, heel on the floor.'], both('apgubi', 'none')),
  tq('juchum', 'st', S.juchum, ['Атқа отырғандай: аяқ кең, тізе бүгулі, арқа түзу. Табандар параллель.', 'Как верхом: ноги широко, колени согнуты, спина прямая. Стопы параллельны.', 'As if on horseback: feet wide, knees bent, back straight. Feet parallel.'], [s(0, 'L', null, 'juchum', 'none', null)], 1),
  tq('dwit-gubi', 'st', S.dwitgubi, ['Салмақтың көбі артқы аяқта. Табандар «L» әрпіндей тік бұрыш жасайды.', 'Большая часть веса на задней ноге. Стопы образуют прямой угол, как буква L.', 'Most of the weight sits on the back leg. The feet form a right angle, like an L.'], both('dwitgubi', 'none')),
  tq('beom', 'st', S.beom, ['Салмақ артқы аяқта, алдыңғы аяқтың тек ұшы тиеді. Тез тебуге дайын тұрыс.', 'Вес на задней ноге, передняя касается пола только носком. Готовность к быстрому удару.', 'Weight on the back leg, only the ball of the front foot touches. Ready for a fast kick.'], both('beom', 'none')),
  tq('arae', 'bl', M.arae, ['Жұдырық қарсы иықтан төмен түсіп, сан үстінде, екі жұдырықтай биікте тоқтайды.', 'Кулак идёт от противоположного плеча вниз и останавливается над бедром на высоте двух кулаков.', 'The fist travels down from the opposite shoulder and stops two fists above the thigh.'], both('apseogi', 'arae')),
  tq('an', 'bl', M.an, ['Білек сырттан ішке қарай жүріп, дененің орта сызығында тоқтайды. Жұдырық иық деңгейінде.', 'Предплечье движется снаружи внутрь до средней линии тела. Кулак на уровне плеча.', 'The forearm travels from outside to the centre line. The fist stops at shoulder height.'], both('apseogi', 'an', false)),
  tq('bakkat', 'bl', M.bakkat, ['Білек іштен сыртқа қарай жүреді. Жұдырық иық деңгейінде, иық сызығында тоқтайды.', 'Предплечье движется изнутри наружу. Кулак останавливается на уровне и линии плеча.', 'The forearm travels from inside to outside and stops level with the shoulder.'], both('apseogi', 'bakkat')),
  tq('eolgul', 'bl', M.eolgul, ['Білек төменнен жоғары көтеріліп, маңдай алдында, бір жұдырықтай қашықтықта тоқтайды.', 'Предплечье поднимается снизу вверх и останавливается перед лбом на расстоянии кулака.', 'The forearm rises and stops in front of the forehead, one fist away.'], both('apseogi', 'eolgul')),
  tq('bandae', 'pu', M.bandae, ['Алдыңғы аяқ пен соғатын қол бір жақта. Жұдырық күн өрімінің деңгейіне тиеді.', 'Бьющая рука и передняя нога с одной стороны. Цель: солнечное сплетение.', 'The punching hand and front foot are on the same side. Aim at the solar plexus.'], both('apseogi', 'bandae')),
  tq('baro-ji', 'pu', M.baroji, ['Алдыңғы аяқ пен соғатын қол әр жақта. Күш жамбастың бұрылуынан шығады.', 'Бьющая рука и передняя нога с разных сторон. Сила идёт от поворота бёдер.', 'The punching hand is opposite the front foot. Power comes from turning the hips.'], both('apgubi', 'baroji', false)),
  tq('eolgul-ji', 'pu', M.olgulji, ['Жұдырық тік сызықпен ерін мен мұрын арасындағы деңгейге барады.', 'Кулак по прямой идёт на уровень между носом и верхней губой.', 'The fist goes straight to the height just below the nose.'], both('apseogi', 'olgulji')),
  tq('ap-chagi', 'ki', M.chagi, ['Алдымен тізе көтеріледі, сосын аяқ ұшының астымен тебіледі. Тепкен соң тізе қайта бүгіледі.', 'Сначала поднимается колено, затем удар подушечкой стопы. После удара колено снова сгибается.', 'Lift the knee first, then strike with the ball of the foot. Pull the knee back after the kick.'], [s(0, 'R', 'R', 'apseogi', 'chagi', 'R'), s(0, 'L', 'L', 'apseogi', 'chagi', 'L')], 'kick'),
];
