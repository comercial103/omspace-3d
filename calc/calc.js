// OMSPACE configurator: choose a model and options, the 3D model and the price update live.
// Loaded by calc/index.html into the published 3D page of the chosen model (window.CFG_MODEL, window.CFG_LANG).
// Prices: EUR excl. VAT, from the 2026 price list (omspace.es/tech-info). ASSUMPTION = placeholder until confirmed.
(function () {
'use strict';
var M_ID = window.CFG_MODEL || 'd6', HOME = window.CFG_HOME || location.href.split(/[?#]/)[0];
var LANG = window.CFG_LANG || 'ru';
var COMMON = {
  module: 5240,          // all-in-one module, construction
  moduleInstall: 2000,   // module + inner services installation (with our crew)
  chef: 1000,            // ASSUMPTION: remote chef-assembly by video (owner's figure; tech page says free)
  delivery: 2500,        // "from" price, confirmed at order
  glassM2: 120,          // ASSUMPTION: double-glazed 5-12-4 unit, EUR per m2
  tripleK: 0.30,         // ASSUMPTION: triple glazing +30 % over the double unit
  arcPlan: 2500          // ARC 9 layout project, inner walls and partitions (price list)
};
// per model: price list values; glazed areas measured on the 3D models (m2): base = dome glass + the standard glass walls
// (with the door), extra = one more glass wall; wall node names: std = glass in the standard, extra = order of extra glass walls
var MODELS = {
  d6:   { label: 'D6',   area: 30,  kit: 38500, wall: 4830, mont: 7000,  base: 59.6,  extra: 7.6,  turn: true, entrance: true,
          std: ['wall_glass_front', 'wall_side_R'], ext: ['wall_side_L', 'wall_glass_back'] },
  d7:   { label: 'D7',   area: 48,  kit: 45500, wall: 5600, mont: 8000,  base: 78.8,  extra: 9.7,
          std: ['wall_glass_front', 'wall_side_R'], ext: ['wall_side_L', 'wall_glass_back'] },
  d8:   { label: 'D8',   area: 64,  kit: 63700, wall: 6230, mont: 8500,  base: 116.6, extra: 13.4,
          std: ['wall_glass_front', 'wall_side_R'], ext: ['wall_side_L', 'wall_glass_back'] },
  d9:   { label: 'D9',   area: 81,  kit: 80500, wall: 7200, mont: 9500,  base: 141.4, extra: 18.0,
          std: ['wall_glass_front', 'wall_side_R'], ext: ['wall_side_L', 'wall_glass_back'] },
  d10:  { label: 'D10',  area: 110, kit: 91700, wall: 7630, mont: 13500, base: 328.4, extra: 25.0,
          std: ['wall_glass_front', 'wall_glass_left'], ext: ['wall_glass_back', 'wall_glass_right'] },
  arc9: { label: 'ARC 9', area: 27.5, kit: 65000, wall: null, mont: 7000, base: 80.4, extra: 0, arc: true }
};
var MD = MODELS[M_ID] || MODELS.d6;
var WA = '48511644964';

// ---------------------------------------------------------------- texts (ru, pl, en, es)
var TX = {
  ru: {
    wheelsT: "Мобильная версия", wheels: "На колёсах или на платформе", wheelsSub: "дом приезжает уже собранным", wheelsNote: "Для версии ARC 9 на колёсах или на платформе с доставкой в собранном виде свяжитесь с нами лично — рассчитаем индивидуально.", wheelsL: "На колёсах/платформе, доставка в сборе", wheelsCta: "Связаться с нами", wheelsMsg: "Здравствуйте! Интересует ARC 9 на колёсах / на платформе с доставкой в собранном виде.",
    title: 'Соберите свой дом', titleArc: 'Соберите свой ARC 9', collapse: 'Свернуть', expand: 'Настроить', arch: 'арка',
    model: 'Модель', kitNote: 'Домокомплект: каркас, остекление, стены, пол, дверь, винтовые сваи.',
    qty: 'Количество домов', qtyEm: 'скидка за объём', qtyFrom: 'от 2 домов — скидка', qtyAt: function (p, n) { return '−' + p + '% при ' + houses(n); },
    qtyNote: '2 дома −2%, 3 дома −3% … от 10 домов −10%. Скидка на дома и опции всего заказа (без монтажа и доставки), модели можно сочетать.',
    walls: 'Стеклянные стены', perWall: 'за стену', of4: 'из 4', std: 'стандарт', wallsNote: 'В стандарте 2 стеклянные стены (одна с дверью) и 2 сплошные.',
    interior: 'Интерьер', modSub: 'кухня, санузел, душ, хранение, кровать', modOn: 'Показан модуль: кухня, санузел с душем, хранение и кровать. Остальное пространство свободно под вашу мебель.',
    modOff: 'В стандарте купол без модуля: пустое пространство с полом.', plan: 'Проект планировки', planSub: 'санузел, гардероб, перегородки',
    planOn: 'Показана планировка ARC 9: санузел, гардероб, кухня, спальная зона.', planOff: 'Без проекта планировки — свободное пространство под вашу планировку.',
    glazing: 'Остекление', glassStd: 'стандарт', glassOpt: 'опция, цена по запросу', triple: 'Тройной стеклопакет', tripleSub: '3 стекла, 2 камеры с аргоном',
    mont: 'Монтаж', found: 'Фундамент', foundNote: 'Винтовые сваи (геошурупы) входят в комплект. Фундамент и установка свай — отдельно, по условиям участка.',
    place: 'Где будет стоять дом', soon: 'скоро', order: 'Ваш заказ', perHouse: 'за дом', clear: 'Очистить заказ', remove: 'убрать', less: 'меньше', more: 'больше',
    kitL: 'Домокомплект', glassWallsL: 'Стеклянные стены', planL: 'Проект планировки и перегородки', glassL: 'Стекло', tripleL: 'Тройной стеклопакет (оценка)',
    montHouse: 'Монтаж дома', montDome: 'Монтаж купола', montModule: 'Монтаж модуля и сетей', chefL: 'Шеф-монтаж удалённо', selfL: 'Самостоятельная сборка',
    delivery: 'Доставка (от, уточняется)', disc: function (p) { return 'Скидка −' + p + '% на дома и опции'; }, ask: 'по запросу',
    totOrder: function (n) { return 'Итого по заказу (' + houses(n) + '),'; }, tot: 'Итого ориентировочно,', exVat: 'без НДС',
    add: 'Добавить в заказ', addMore: function (q, l) { return '+ Добавить ' + (q > 1 ? q + ' × ' : '') + l + ' в заказ'; }, added: 'Добавлено в заказ',
    waOne: 'Отправить расчёт в WhatsApp', waOrder: 'Отправить заказ в WhatsApp', note: 'Предварительный расчёт. Точная цена, доставка и сроки — в коммерческом предложении.',
    optWalls: function (n) { return n + ' стекл. стены из 4'; }, optPlan: 'проект планировки', optGlass: 'стекло', optTriple: 'тройной пакет',
    optMont: { crew: 'монтаж OMSPACE', chef: 'шеф-монтаж', self: 'своя сборка' },
    msgHi: 'Здравствуйте! Заказ с сайта OMSPACE:', msgAll: 'Всего', msgDel: 'Доставка от', msgDel2: '(уточняется)', msgTot: 'Итого ориентировочно', msgPlace: 'Местность', msgAskGlass: 'часть опций по запросу',
    houses: function (n) { var a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? 'дом' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'дома' : 'домов'); },
    glass: ['Прозрачное', 'Сверхпрозрачное', 'Зеркальное', 'Евро-бронза', 'Золотая бронза', 'Евро-серое', 'Тёмно-серое', 'Чёрное', 'Сине-серое', 'Голубое', 'Тёмно-синее', 'Тёмно-зелёное', 'Светло-зелёное'],
    montOpt: [['Бригада OMSPACE', 'сборка купола под ключ', 'сборка дома под ключ'], ['Шеф-монтаж удалённо', 'ваша команда, мы ведём по видео'], ['Собираю сам', 'по видеоинструкции']],
    places: ['Лес', 'Берег моря', 'Горы', 'Озёра', 'Пустыня', 'Зима', 'Оливковая роща']
  },
  pl: {
    wheelsT: "Wersja mobilna", wheels: "Na kołach lub na platformie", wheelsSub: "dom przyjeżdża już zmontowany", wheelsNote: "Wersję ARC 9 na kołach lub na platformie z dostawą w stanie zmontowanym wyceniamy indywidualnie — skontaktuj się z nami bezpośrednio.", wheelsL: "Na kołach/platformie, dostawa w całości", wheelsCta: "Skontaktuj się z nami", wheelsMsg: "Dzień dobry! Interesuje mnie ARC 9 na kołach / na platformie z dostawą w stanie zmontowanym.",
    title: 'Skonfiguruj swój dom', titleArc: 'Skonfiguruj swój ARC 9', collapse: 'Zwiń', expand: 'Konfiguruj', arch: 'łuk',
    model: 'Model', kitNote: 'Zestaw domu: konstrukcja, przeszklenia, ściany, podłoga, drzwi, pale śrubowe.',
    qty: 'Liczba domów', qtyEm: 'rabat za ilość', qtyFrom: 'od 2 domów — rabat', qtyAt: function (p, n) { return '−' + p + '% przy ' + houses(n); },
    qtyNote: '2 domy −2%, 3 domy −3% … od 10 domów −10%. Rabat na domy i opcje w całym zamówieniu (bez montażu i dostawy), modele można łączyć.',
    walls: 'Ściany szklane', perWall: 'za ścianę', of4: 'z 4', std: 'standard', wallsNote: 'W standardzie 2 ściany szklane (jedna z drzwiami) i 2 pełne.',
    interior: 'Wnętrze', modSub: 'kuchnia, łazienka, prysznic, schowki, łóżko', modOn: 'Pokazany moduł: kuchnia, łazienka z prysznicem, schowki i łóżko. Reszta przestrzeni jest wolna pod Twoje meble.',
    modOff: 'W standardzie kopuła bez modułu: pusta przestrzeń z podłogą.', plan: 'Projekt układu wnętrza', planSub: 'łazienka, garderoba, ścianki działowe',
    planOn: 'Pokazany układ ARC 9: łazienka, garderoba, kuchnia, strefa sypialna.', planOff: 'Bez projektu układu — wolna przestrzeń pod Twój układ.',
    glazing: 'Przeszklenie', glassStd: 'standard', glassOpt: 'opcja, cena na zapytanie', triple: 'Pakiet trzyszybowy', tripleSub: '3 szyby, 2 komory z argonem',
    mont: 'Montaż', found: 'Fundament', foundNote: 'Pale śrubowe są w zestawie. Fundament i wkręcenie pali — osobno, zależnie od działki.',
    place: 'Gdzie stanie dom', soon: 'wkrótce', order: 'Twoje zamówienie', perHouse: 'za dom', clear: 'Wyczyść zamówienie', remove: 'usuń', less: 'mniej', more: 'więcej',
    kitL: 'Zestaw domu', glassWallsL: 'Ściany szklane', planL: 'Projekt układu i ścianki działowe', glassL: 'Szkło', tripleL: 'Pakiet trzyszybowy (szacunek)',
    montHouse: 'Montaż domu', montDome: 'Montaż kopuły', montModule: 'Montaż modułu i instalacji', chefL: 'Zdalny nadzór montażu', selfL: 'Montaż samodzielny',
    delivery: 'Dostawa (od, do potwierdzenia)', disc: function (p) { return 'Rabat −' + p + '% na domy i opcje'; }, ask: 'na zapytanie',
    totOrder: function (n) { return 'Razem za zamówienie (' + houses(n) + '),'; }, tot: 'Razem orientacyjnie,', exVat: 'bez VAT',
    add: 'Dodaj do zamówienia', addMore: function (q, l) { return '+ Dodaj ' + (q > 1 ? q + ' × ' : '') + l + ' do zamówienia'; }, added: 'Dodano do zamówienia',
    waOne: 'Wyślij wycenę przez WhatsApp', waOrder: 'Wyślij zamówienie przez WhatsApp', note: 'Wycena wstępna. Dokładna cena, dostawa i terminy — w ofercie handlowej.',
    optWalls: function (n) { return n + ' ściany szklane z 4'; }, optPlan: 'projekt układu', optGlass: 'szkło', optTriple: 'pakiet trzyszybowy',
    optMont: { crew: 'montaż OMSPACE', chef: 'nadzór zdalny', self: 'montaż samodzielny' },
    msgHi: 'Dzień dobry! Zamówienie ze strony OMSPACE:', msgAll: 'Razem', msgDel: 'Dostawa od', msgDel2: '(do potwierdzenia)', msgTot: 'Razem orientacyjnie', msgPlace: 'Miejsce', msgAskGlass: 'część opcji na zapytanie',
    houses: function (n) { var a = n % 10, b = n % 100; return n + ' ' + (n === 1 ? 'dom' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'domy' : 'domów'); },
    glass: ['Przezroczyste', 'Ultra przezroczyste', 'Lustrzane', 'Euro brąz', 'Złoty brąz', 'Euro szare', 'Ciemnoszare', 'Czarne', 'Niebieskoszare', 'Błękitne', 'Ciemnoniebieskie', 'Ciemnozielone', 'Jasnozielone'],
    montOpt: [['Ekipa OMSPACE', 'montaż kopuły pod klucz', 'montaż domu pod klucz'], ['Zdalny nadzór montażu', 'Twoja ekipa, prowadzimy przez wideo'], ['Montuję sam', 'według instrukcji wideo']],
    places: ['Las', 'Wybrzeże', 'Góry', 'Jeziora', 'Pustynia', 'Zima', 'Gaj oliwny']
  },
  en: {
    wheelsT: "Mobile version", wheels: "On wheels or on a platform", wheelsSub: "the house arrives fully assembled", wheelsNote: "For an ARC 9 on wheels or on a platform delivered fully assembled, please contact us directly — we price it individually.", wheelsL: "On wheels/platform, delivered assembled", wheelsCta: "Contact us", wheelsMsg: "Hello! I'm interested in an ARC 9 on wheels / on a platform, delivered fully assembled.",
    title: 'Configure your house', titleArc: 'Configure your ARC 9', collapse: 'Collapse', expand: 'Configure', arch: 'arch',
    model: 'Model', kitNote: 'House kit: frame, glazing, walls, floor, door, screw piles.',
    qty: 'Number of houses', qtyEm: 'volume discount', qtyFrom: 'discount from 2 houses', qtyAt: function (p, n) { return '−' + p + '% for ' + houses(n); },
    qtyNote: '2 houses −2%, 3 houses −3% … 10 or more houses −10%. The discount applies to the houses and options of the whole order (not assembly or delivery); models can be combined.',
    walls: 'Glass walls', perWall: 'per wall', of4: 'of 4', std: 'standard', wallsNote: 'Standard: 2 glass walls (one with the door) and 2 solid walls.',
    interior: 'Interior', modSub: 'kitchen, bathroom, shower, storage, bed', modOn: 'Shown: the module with kitchen, bathroom with shower, storage and bed. The rest of the space is free for your furniture.',
    modOff: 'Standard dome without the module: an empty space with a floor.', plan: 'Layout project', planSub: 'bathroom, wardrobe, partitions',
    planOn: 'Shown: the ARC 9 layout with bathroom, wardrobe, kitchen and sleeping area.', planOff: 'Without the layout project — free space for your own layout.',
    glazing: 'Glazing', glassStd: 'standard', glassOpt: 'option, price on request', triple: 'Triple glazing', tripleSub: '3 panes, 2 argon-filled cavities',
    mont: 'Assembly', found: 'Foundation', foundNote: 'Screw piles are included in the kit. The foundation and pile installation are separate and depend on the site.',
    place: 'Where the house will stand', soon: 'soon', order: 'Your order', perHouse: 'per house', clear: 'Clear order', remove: 'remove', less: 'less', more: 'more',
    kitL: 'House kit', glassWallsL: 'Glass walls', planL: 'Layout project and partitions', glassL: 'Glass', tripleL: 'Triple glazing (estimate)',
    montHouse: 'House assembly', montDome: 'Dome assembly', montModule: 'Module and services installation', chefL: 'Remote assembly supervision', selfL: 'Self-assembly',
    delivery: 'Delivery (from, to be confirmed)', disc: function (p) { return 'Discount −' + p + '% on houses and options'; }, ask: 'on request',
    totOrder: function (n) { return 'Order total (' + houses(n) + '),'; }, tot: 'Estimated total,', exVat: 'excl. VAT',
    add: 'Add to order', addMore: function (q, l) { return '+ Add ' + (q > 1 ? q + ' × ' : '') + l + ' to the order'; }, added: 'Added to the order',
    waOne: 'Send the quote via WhatsApp', waOrder: 'Send the order via WhatsApp', note: 'Preliminary estimate. The exact price, delivery and timing come in the commercial offer.',
    optWalls: function (n) { return n + ' of 4 walls glazed'; }, optPlan: 'layout project', optGlass: 'glass', optTriple: 'triple glazing',
    optMont: { crew: 'OMSPACE assembly', chef: 'remote supervision', self: 'self-assembly' },
    msgHi: 'Hello! Order from the OMSPACE website:', msgAll: 'Total', msgDel: 'Delivery from', msgDel2: '(to be confirmed)', msgTot: 'Estimated total', msgPlace: 'Location', msgAskGlass: 'some options on request',
    houses: function (n) { return n + ' ' + (n === 1 ? 'house' : 'houses'); },
    glass: ['Clear', 'Ultra clear', 'Mirror', 'Euro bronze', 'Golden bronze', 'Euro grey', 'Dark grey', 'Black', 'Blue grey', 'Light blue', 'Dark blue', 'Dark green', 'Light green'],
    montOpt: [['OMSPACE crew', 'turnkey dome assembly', 'turnkey house assembly'], ['Remote supervision', 'your team, we guide by video'], ['I build it myself', 'with the video instructions']],
    places: ['Forest', 'Seaside', 'Mountains', 'Lakes', 'Desert', 'Winter', 'Olive grove']
  },
  es: {
    wheelsT: "Versión móvil", wheels: "Sobre ruedas o sobre plataforma", wheelsSub: "la casa llega ya montada", wheelsNote: "Para el ARC 9 sobre ruedas o sobre plataforma entregado ya montado, contáctanos directamente: lo calculamos de forma individual.", wheelsL: "Sobre ruedas/plataforma, entrega montada", wheelsCta: "Contáctanos", wheelsMsg: "¡Hola! Me interesa el ARC 9 sobre ruedas / sobre plataforma, entregado ya montado.",
    title: 'Configura tu casa', titleArc: 'Configura tu ARC 9', collapse: 'Ocultar', expand: 'Configurar', arch: 'arco',
    model: 'Modelo', kitNote: 'Kit de casa: estructura, acristalamiento, paredes, suelo, puerta, pilotes de tornillo.',
    qty: 'Número de casas', qtyEm: 'descuento por volumen', qtyFrom: 'descuento desde 2 casas', qtyAt: function (p, n) { return '−' + p + '% con ' + houses(n); },
    qtyNote: '2 casas −2%, 3 casas −3% … desde 10 casas −10%. El descuento se aplica a las casas y opciones de todo el pedido (sin montaje ni entrega); se pueden combinar modelos.',
    walls: 'Paredes de vidrio', perWall: 'por pared', of4: 'de 4', std: 'estándar', wallsNote: 'Estándar: 2 paredes de vidrio (una con la puerta) y 2 paredes macizas.',
    interior: 'Interior', modSub: 'cocina, baño, ducha, almacenaje, cama', modOn: 'Se muestra el módulo: cocina, baño con ducha, almacenaje y cama. El resto del espacio queda libre para tus muebles.',
    modOff: 'Cúpula estándar sin módulo: espacio vacío con suelo.', plan: 'Proyecto de distribución', planSub: 'baño, vestidor, tabiques',
    planOn: 'Se muestra la distribución del ARC 9: baño, vestidor, cocina y zona de dormir.', planOff: 'Sin proyecto de distribución: espacio libre para tu distribución.',
    glazing: 'Acristalamiento', glassStd: 'estándar', glassOpt: 'opción, precio bajo consulta', triple: 'Triple acristalamiento', tripleSub: '3 vidrios, 2 cámaras con argón',
    mont: 'Montaje', found: 'Cimentación', foundNote: 'Los pilotes de tornillo están incluidos. La cimentación y la colocación de pilotes van aparte, según la parcela.',
    place: 'Dónde estará la casa', soon: 'pronto', order: 'Tu pedido', perHouse: 'por casa', clear: 'Vaciar pedido', remove: 'quitar', less: 'menos', more: 'más',
    kitL: 'Kit de casa', glassWallsL: 'Paredes de vidrio', planL: 'Proyecto de distribución y tabiques', glassL: 'Vidrio', tripleL: 'Triple acristalamiento (estimación)',
    montHouse: 'Montaje de la casa', montDome: 'Montaje de la cúpula', montModule: 'Montaje del módulo e instalaciones', chefL: 'Supervisión remota del montaje', selfL: 'Montaje propio',
    delivery: 'Entrega (desde, a confirmar)', disc: function (p) { return 'Descuento −' + p + '% en casas y opciones'; }, ask: 'bajo consulta',
    totOrder: function (n) { return 'Total del pedido (' + houses(n) + '),'; }, tot: 'Total estimado,', exVat: 'sin IVA',
    add: 'Añadir al pedido', addMore: function (q, l) { return '+ Añadir ' + (q > 1 ? q + ' × ' : '') + l + ' al pedido'; }, added: 'Añadido al pedido',
    waOne: 'Enviar el cálculo por WhatsApp', waOrder: 'Enviar el pedido por WhatsApp', note: 'Cálculo preliminar. El precio exacto, la entrega y los plazos, en la oferta comercial.',
    optWalls: function (n) { return n + ' de 4 paredes de vidrio'; }, optPlan: 'proyecto de distribución', optGlass: 'vidrio', optTriple: 'triple acristalamiento',
    optMont: { crew: 'montaje OMSPACE', chef: 'supervisión remota', self: 'montaje propio' },
    msgHi: '¡Hola! Pedido desde la web de OMSPACE:', msgAll: 'Total', msgDel: 'Entrega desde', msgDel2: '(a confirmar)', msgTot: 'Total estimado', msgPlace: 'Ubicación', msgAskGlass: 'algunas opciones bajo consulta',
    houses: function (n) { return n + ' ' + (n === 1 ? 'casa' : 'casas'); },
    glass: ['Transparente', 'Ultra transparente', 'Espejo', 'Bronce euro', 'Bronce dorado', 'Gris euro', 'Gris oscuro', 'Negro', 'Gris azulado', 'Azul claro', 'Azul oscuro', 'Verde oscuro', 'Verde claro'],
    montOpt: [['Equipo OMSPACE', 'montaje de la cúpula llave en mano', 'montaje de la casa llave en mano'], ['Supervisión remota', 'tu equipo, te guiamos por vídeo'], ['Lo monto yo', 'con las instrucciones en vídeo']],
    places: ['Bosque', 'Costa', 'Montaña', 'Lagos', 'Desierto', 'Invierno', 'Olivar']
  }
};
if (!TX[LANG]) LANG = 'en';
var T = TX[LANG];
var houses = function (n) { return T.houses(n); };

// glass types = presets of the 3D viewer's own glass panel (#gl); the configurator clicks the viewer's preset
var GLASS = [
  { id: 'Clear',             c: '#e0e8ea', std: true },
  { id: 'Ultra Clear',       c: '#f4f8fa' },
  { id: 'Mirror · standard', c: '#8f8a84' },
  { id: 'Euro Bronze',       c: '#a9a097' },
  { id: 'Golden Bronze',     c: '#c7ab83' },
  { id: 'Euro Grey',         c: '#9da0a2' },
  { id: 'Dark Grey',         c: '#7b7f8a' },
  { id: 'Black',             c: '#686f75' },
  { id: 'Blue Grey',         c: '#99a9c0' },
  { id: 'Ford Blue',         c: '#8fc5f8' },
  { id: 'Dark Blue',         c: '#4170cf' },
  { id: 'Dark Green',        c: '#76b88f' },
  { id: 'F-Green',           c: '#bdeed4' }
];
GLASS.forEach(function (g, i) { g.name = T.glass[i]; });
var MONT = [
  { id: 'crew', name: T.montOpt[0][0], sub: MD.arc ? T.montOpt[0][2] : T.montOpt[0][1] },
  { id: 'chef', name: T.montOpt[1][0], sub: T.montOpt[1][1] },
  { id: 'self', name: T.montOpt[2][0], sub: T.montOpt[2][1] }
];
var PLACES = [
  { id: 'forest', name: T.places[0], on: true },
  { id: 'sea', name: T.places[1], on: true },
  { id: 'mount', name: T.places[2], on: true },
  { id: 'lakes', name: T.places[3], on: true },
  { id: 'desert', name: T.places[4], on: true },
  { id: 'winter', name: T.places[5], on: true },
  { id: 'olive', name: T.places[6], on: true }
];

// state: kept in the URL hash so switching models keeps the choice
var S = { walls: 2, module: false, glass: 'Clear', triple: false, mont: 'crew', place: 'forest', qty: 1, wheels: false };
(location.hash.slice(1).split('&')).forEach(function (kv) {
  var p = kv.split('='), k = p[0], v = decodeURIComponent(p[1] || ''); if (!(k in S)) return;
  S[k] = (k === 'walls') ? Math.max(2, Math.min(4, +v || 2)) : (k === 'qty') ? Math.max(1, Math.min(99, +v || 1)) : (k === 'module' || k === 'triple' || k === 'wheels') ? v === '1' : v;
});
if (!GLASS.some(function (g) { return g.id === S.glass; })) S.glass = 'Clear';
if (MD.arc) S.walls = 2; else S.wheels = false;
function hashOf() { return '#walls=' + S.walls + '&module=' + (S.module ? 1 : 0) + '&glass=' + encodeURIComponent(S.glass) + '&triple=' + (S.triple ? 1 : 0) + '&mont=' + S.mont + '&place=' + S.place + '&qty=' + S.qty + (S.wheels ? '&wheels=1' : ''); }
function urlOf(m) { return HOME + '?m=' + m + '&lang=' + LANG + hashOf(); }

// volume discount on houses + options of the whole order (assembly and delivery excluded): 2 houses -2 %, 3 houses -3 % ... 10 and more houses -10 % (max)
var discPct = function (n) { return n >= 2 ? Math.min(n, 10) : 0; };
// order (cart) kept in localStorage so it survives switching models; item = one configuration x quantity
var CART_KEY = 'omspace_cart_v1';
function cartGet() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
function cartSet(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
var tripleCost = function () { return Math.round((MD.base + MD.extra * (S.walls - 2)) * COMMON.glassM2 * COMMON.tripleK / 10) * 10; };

function lines() {
  var L = [[T.kitL + ' ' + MD.label, MD.kit]];
  if (!MD.arc && S.walls > 2) L.push([T.glassWallsL + ' +' + (S.walls - 2), MD.wall * (S.walls - 2)]);
  if (S.module) L.push(MD.arc ? [T.planL, COMMON.arcPlan] : [MODNAME, COMMON.module]);
  var g = GLASS.filter(function (x) { return x.id === S.glass; })[0];
  if (!g.std) L.push([T.glassL + ': ' + g.name.toLowerCase(), null]);
  if (MD.arc && S.wheels) L.push([T.wheelsL, null]);
  if (S.triple) L.push([T.tripleL, tripleCost()]);
  if (S.mont === 'crew') { L.push([MD.arc ? T.montHouse : T.montDome, MD.mont, 'mont']); if (S.module && !MD.arc) L.push([T.montModule, COMMON.moduleInstall, 'mont']); }
  if (S.mont === 'chef') L.push([T.chefL, COMMON.chef, 'mont']);
  if (S.mont === 'self') L.push([T.selfL, 0, 'mont']);
  return L;
}
var MODNAME = LANG === 'pl' ? 'Moduł all-in-one' : LANG === 'es' ? 'Módulo all-in-one' : LANG === 'en' ? 'All-in-one module' : 'Модуль all-in-one';

function currentItem() {
  var g = GLASS.filter(function (x) { return x.id === S.glass; })[0], L = lines();
  var opts = [];
  if (!MD.arc) opts.push(T.optWalls(S.walls));
  if (S.module) opts.push(MD.arc ? T.optPlan : MODNAME.toLowerCase());
  opts.push(T.optGlass + ': ' + g.name.toLowerCase() + (S.triple ? ', ' + T.optTriple : ''));
  opts.push(T.optMont[S.mont]);
  if (MD.arc && S.wheels) opts.push(T.wheelsL.toLowerCase());
  return { m: M_ID, label: MD.label, qty: S.qty, unit: L.reduce(function (a, l) { return a + (l[1] || 0); }, 0), base: L.reduce(function (a, l) { return a + (l[2] === 'mont' ? 0 : (l[1] || 0)); }, 0), ask: L.some(function (l) { return l[1] == null; }), opts: opts.join(' · '), hash: hashOf() };
}
function orderOf(items) {
  var n = items.reduce(function (a, it) { return a + it.qty; }, 0), sub = items.reduce(function (a, it) { return a + it.unit * it.qty; }, 0);
  // the discount applies to the houses and their options only (not to assembly, not to delivery)
  var base = items.reduce(function (a, it) { return a + (it.base != null ? it.base : it.unit) * it.qty; }, 0);
  var pct = discPct(n), disc = Math.round(base * pct / 100);
  return { n: n, sub: sub, pct: pct, disc: disc, delivery: COMMON.delivery, total: sub - disc + COMMON.delivery };
}

// ---------------------------------------------------------------- 3D
var three = null, hiddenByModule = [], house = null;
// wait until the viewer has finished its own material pass (the loading screen is gone)
function when3D(cb) {
  var l = document.getElementById('load');
  if (window.OMS && l && getComputedStyle(l).display === 'none') return setTimeout(function () { cb(window.OMS); }, 600);
  setTimeout(function () { when3D(cb); }, 300);
}
function node(n) { return three.root.getObjectByName(n); }
function redraw() { try { three.renderer.shadowMap.needsUpdate = true; } catch (e) {} three.dirty(); }
function eachTri(o, fn) {   // fn(i0,i1,i2, cx,cy,cz) with the triangle centre in world space
  var T = three.THREE, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), g = o.geometry, p = g.attributes.position, idx = g.index, n = idx ? idx.count : p.count;
  for (var i = 0; i < n; i += 3) {
    var i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
    a.fromBufferAttribute(p, i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, i2).applyMatrix4(o.matrixWorld);
    fn(i0, i1, i2, (a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3);
  }
}
function keepTris(o, test) { var keep = [], cut = 0; eachTri(o, function (i0, i1, i2, x, y, z) { if (test(x, y, z)) keep.push(i0, i1, i2); else cut++; }); if (cut) { var ng = o.geometry.clone(); ng.setIndex(keep); o.geometry = ng; } if (!keep.length) { o.visible = false; o.userData.cfgDrop = true; } return cut; }

// D6: the model has the door on +X and the terrace on +Z: turn the house a quarter turn so the entrance,
// the module and the bed face the terrace; terrace, lawn and forest stay
function turnHouse() {
  var T = three.THREE, KEEP = /^(ground|site_terrace|lib_plant_terrace_palm)$/; house = new T.Group(); house.name = 'cfg_house';
  three.root.children.slice().forEach(function (c) { if (!KEEP.test(c.name)) house.attach(c); });
  three.root.add(house); house.rotation.y = -Math.PI / 2; house.updateMatrixWorld(true);
}
// D6: the terrace sofa set is one merged mesh; the two armchairs right in front of the door are cut out of it
function clearEntrance() {
  var t = node('site_terrace'); if (!t) return; t.updateMatrixWorld(true);
  t.traverse(function (o) { if (o.isMesh && /sofa-set/.test(o.material.name)) keepTris(o, function (x, y, z) { return !(x > -1.25 && x < 2.7 && z > 3.0 && z < 5.05); }); });
}
// interior: only the all-in-one module stays (kitchen, bathroom with shower, storage, ladder, bed with mandala, nightstands);
// free furniture and decor go. The module is found by its carcass (black_builtin) and front panel (birch_ply).
var DECOR = /^(interior_lib|lib_tea|lib_rug|omspace_tea_pouf|lib_plant_(?!terrace)|lib_lamp_|lib_work_|lib_desktop|prop_(?!pillow)|lib_garland|lib_hanger|lib_sneakers|omspace_landscape_framed|lib_fruit_bowl|lib_compact_espresso|lib_stainless_cooking|lib_glass_and_ceramic|lib_bath_toothbrush|bath_towels_rolled|lib_socket_plates)/;
var DROPM = /^(omspace_v27_(desk|macbook|mug|notebook|opal_globe|lamp_brass|garland)|mac_|potted_plant|leaf_green|pot_clay|rug_)/;
var SOFTM = /^(linen|fabric|wool|book|brass|slate)/;
var KEEPM = /corner|joint|bead|oak_floor/;
function stripFurniture() {
  three.root.children.slice().forEach(function (o) { if (DECOR.test(o.name)) o.parent.remove(o); });
  var I = node('interior'); if (!I) return; three.root.updateMatrixWorld(true);
  var T = three.THREE, mb = null, front = null;
  three.root.traverse(function (m) { if (!m.isMesh) return; var b = new T.Box3().setFromObject(m);
    if (m.material.name === 'black_builtin') mb = mb ? mb.union(b) : b;
    if (m.material.name === 'birch_ply') front = Math.max(front == null ? -1e9 : front, b.max.x); });
  if (!mb) return;
  if (front == null) front = mb.max.x;
  var zh = Math.max(Math.abs(mb.min.z), Math.abs(mb.max.z));
  var MODZ = { x0: mb.min.x - 0.25, x1: front + 0.02, z: zh + 0.15 }, BEDZ = { x0: front, x1: front + 1.9, z: 1.0, y: 1.05 };
  I.traverse(function (o) {
    if (!o.isMesh) return; var mn = o.material.name;
    if (KEEPM.test(mn)) return;
    if (DROPM.test(mn) || (!mn && /plant/.test(o.parent && o.parent.name || ''))) { o.visible = false; o.userData.cfgDrop = true; return; }
    var soft = SOFTM.test(mn);
    keepTris(o, function (x, y, z) {
      var inMod = x > MODZ.x0 && x < MODZ.x1 && Math.abs(z) < MODZ.z;
      var inBed = x > BEDZ.x0 && x < BEDZ.x1 && Math.abs(z) < BEDZ.z && y < BEDZ.y;
      // module parts (kitchen, ladder, shelves) end ~1.9 m in front of the module; farther only loose furniture stands
      return soft ? (inMod || inBed) : (x > MODZ.x0 && x < BEDZ.x1 && Math.abs(z) < zh + 0.3);
    });
  });
}

// walls: a solid wall becomes glass by giving its spandrel panes the model's glass material and hiding the inner lining;
// a glass wall becomes solid by giving its panes a spandrel (opaque) material. Door wall and corners never change.
var GLASSMAT = null, SOLIDMAT = null;
function wallMats() {
  three.root.traverse(function (m) {
    if (!m.isMesh) return; var n = m.material.name;
    if (!GLASSMAT && /^glass_mirror(_wall)?$/.test(n)) GLASSMAT = m.material;
    if (!SOLIDMAT && n === 'glass_spandrel') SOLIDMAT = m.material;
  });
  if (!SOLIDMAT) SOLIDMAT = new three.THREE.MeshStandardMaterial({ name: 'cfg_spandrel', color: 0x2b2f34, roughness: 0.42, metalness: 0.35, side: three.THREE.DoubleSide });
}
function setWall(name, glass) {
  var w = node(name); if (!w) return;
  w.traverse(function (m) {
    if (!m.isMesh) return; var n = m.material.name;
    if (m.userData.cfgKind == null) m.userData.cfgKind = /^glass_mirror(_wall)?$/.test(n) ? 'pane' : n === 'glass_spandrel' ? 'pane' : n === 'wall_lining' ? 'lining' : '';
    if (m.userData.cfgKind === 'pane') m.material = glass ? GLASSMAT : SOLIDMAT;
    if (m.userData.cfgKind === 'lining') m.visible = !glass;
  });
}
function applyWalls() {
  if (MD.arc) return;
  MD.std.forEach(function (n) { setWall(n, true); });
  MD.ext.forEach(function (n, i) { setWall(n, S.walls >= 3 + i); });
}
// without the module the dome is shown empty (floor only)
var FURN = /^(interior_v\d+|bath_|dr_bath|lib_(?!plant_terrace)|prop_|headboard|ac_unit|omspace_landscape|omspace_tea)/;
var ARC_IN = /^(interior|wall_bath_|wall_wardrobe|dr_bath_|decor_kitchen_sink|decor_fruit_bowl)/;
function applyModule() {
  if (!hiddenByModule.length) {
    (house || three.root).children.forEach(function (c) { if (MD.arc ? ARC_IN.test(c.name) : FURN.test(c.name)) hiddenByModule.push(c); });
    var I = node('interior');
    if (I && !MD.arc) I.children.forEach(function (c) { var keep = false; c.traverse(function (o) { if (o.isMesh && o.material.name === 'oak_floor') keep = true; }); if (!keep) hiddenByModule.push(c); });
    if (I && MD.arc) { hiddenByModule.splice(hiddenByModule.indexOf(I), 1); I.children.forEach(function (c) { var keep = false; c.traverse(function (o) { if (o.isMesh && /oak_floor|deck_larch|stone_step|outdoor_cushion|grass|gravel/.test(o.material.name)) keep = true; }); if (!keep) hiddenByModule.push(c); }); }
  }
  hiddenByModule.forEach(function (o) { o.visible = S.module && !o.userData.cfgDrop; });
}
function applyGlass() {
  var b = [].slice.call(document.querySelectorAll('#gl button')).filter(function (x) { return x.textContent.trim() === S.glass; })[0];
  if (b && !b.classList.contains('on')) b.click();
}
// tall trees close to the house block the view while orbiting: hide them (instances scaled to 0) within a radius
function clearTrees() {
  var T = three.THREE, m4 = new T.Matrix4(), p = new T.Vector3(), zero = new T.Matrix4().makeScale(0, 0, 0);
  var bb = new T.Box3().setFromObject(node('interior') || three.root), half = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
  var Rt = Math.max(18, half + 14), Ro = Math.max(13, half + 9);
  three.scene.traverse(function (o) {
    if (!o.isInstancedMesh) return;
    var tall = /env_(cypress|spruce|pine|birch)|env_tree_shadows/.test(o.name), olive = /env_olive/.test(o.name);
    if (!tall && !olive) return;
    var R = tall ? Rt : Ro; o.updateMatrixWorld();
    for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); p.setFromMatrixPosition(m4.clone().premultiply(o.matrixWorld)); if (Math.hypot(p.x, p.z) < R) o.setMatrixAt(i, zero); }
    o.instanceMatrix.needsUpdate = true; if (o.computeBoundingSphere) o.computeBoundingSphere();
  });
}
// landscape: the same model in other surroundings, built from the scene's own landscape pieces plus a water plane
var PL = null;
function placeInit() {
  if (PL) return PL;
  var Tt = three.THREE, c = three.camera.position, d = new Tt.Vector2(-c.x, -c.z);
  if (d.length() < 1e-3) d.set(0, -1); d.normalize();
  PL = { d: d, items: [] };
  three.scene.traverse(function (o) {
    var key = o.name || (o.parent && o.parent.name === 'ground' ? 'ground near' : '');
    if (!o.isMesh || !/env_|far range|ground/.test(key)) return;
    PL.items.push({ o: o, key: key, map: o.material && o.material.map, vis: o.visible, sy: o.scale.y, col: o.material && o.material.color ? o.material.color.clone() : null,
      m: o.isInstancedMesh ? o.instanceMatrix.array.slice() : null });
  });
  // water (and a sand strip) behind the house as seen from the start view; lifted above the lawn to avoid depth fighting
  var mk = function (w, dep, near, col, y, rough, env, nm) {
    var g = new Tt.PlaneGeometry(w, dep); g.rotateX(-Math.PI / 2);
    var w3 = new Tt.Mesh(g, new Tt.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0, envMapIntensity: env }));
    w3.position.set(d.x * (near + dep / 2), y, d.y * (near + dep / 2)); w3.rotation.y = Math.atan2(d.x, d.y);
    w3.name = nm; w3.visible = false; w3.userData = { w: w, near: near, far: near + dep }; three.scene.add(w3); return w3;
  };
  // the far ground's colours are fixed in its shader: turn them into uniforms so a landscape can recolour them
  three.scene.traverse(function (o) {
    var gr = o.name === 'ground far' || (o.parent && o.parent.name === 'ground');
    if (!o.isMesh || !gr || !o.material.onBeforeCompile || o.material.userData.cfgGround) return;
    var m = o.material, orig = m.onBeforeCompile; m.userData.cfgGround = true;
    PL.gu = PL.gu || { uGF: { value: new Tt.Vector3(.10, .15, .044) }, uGA: { value: new Tt.Vector3(.52, .83, .42) }, uGB: { value: new Tt.Vector3(.92, 1.19, .83) } };
    m.onBeforeCompile = function (sh) {
      orig(sh); Object.assign(sh.uniforms, PL.gu);
      sh.fragmentShader = 'uniform vec3 uGF;uniform vec3 uGA;uniform vec3 uGB;\n' + sh.fragmentShader.replace('vec3(.10,.15,.044)', 'uGF').replace('vec3(.52,.83,.42)', 'uGA').replace('vec3(.92,1.19,.83)', 'uGB');
    };
    m.customProgramCacheKey = function () { return 'cfg-ground-' + o.name; }; m.needsUpdate = true;
  });
  var grove = [], byKey = {}, rnd = (function (a) { return function () { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; })(9137);
  three.scene.traverse(function (o) { if (o.isInstancedMesh && /env_(olive|cypress)/.test(o.name)) grove.push(o); });
  grove.forEach(function (o) {
    var olive = /olive/.test(o.name), n = olive ? 90 : 26, src = [], m4 = new Tt.Matrix4(), pp = new Tt.Vector3(), qq = new Tt.Quaternion(), ss = new Tt.Vector3();
    for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.decompose(pp, qq, ss); if (ss.x > 0.01) src.push({ q: qq.clone(), s: ss.clone(), y: pp.y }); }
    if (!src.length) return;
    var key = o.name + ':' + o.count, pos = byKey[key];
    if (!pos) { pos = byKey[key] = []; for (var k = 0; k < n; k++) { var a = rnd() * Math.PI * 2, r = (olive ? 22 : 30) + Math.pow(rnd(), 0.8) * (olive ? 130 : 110); pos.push([Math.cos(a) * r, Math.sin(a) * r, rnd() * Math.PI * 2, 0.8 + rnd() * 0.5, Math.floor(rnd() * 1000)]); } }
    var im = new Tt.InstancedMesh(o.geometry, o.material, pos.length); im.name = 'cfg grove'; im.castShadow = o.castShadow; im.receiveShadow = o.receiveShadow; im.visible = false;
    pos.forEach(function (t, k) { var b = src[t[4] % src.length]; im.setMatrixAt(k, m4.compose(new Tt.Vector3(t[0], b.y, t[1]), b.q.clone().multiply(new Tt.Quaternion().setFromAxisAngle(new Tt.Vector3(0, 1, 0), t[2])), b.s.clone().multiplyScalar(t[3]))); });
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; o.parent.add(im); PL.grove = (PL.grove || []).concat(im);
  });
  PL.sea = mk(3000, 1400, 34, 0x1f6d8f, 0.35, 0.3, 0.35, 'cfg water');
  PL.sand = mk(3000, 12, 24, 0xd8c39a, 0.2, 1, 0.2, 'cfg sand');
  PL.lake = mk(240, 55, 26, 0x2f5f6e, 0.35, 0.25, 0.35, 'cfg water');
  return PL;
}
var PLACE_SET = {
  forest: {},
  sea: { hide: /env_(spruce|pine|birch|far_spruce|far_pine|far_birch|tree_shadows|fern|mount1|mount2)/, sy: { 'far range': 0.45 }, tint: { 'ground far': 0xe4cf9e }, water: 'sea' },
  mount: { hide: /env_(olive|cypress|daisy)/, sy: { 'env_mount1': 2.6, 'env_mount2': 2.3, 'far range': 1.7 } },
  lakes: { hide: /env_(olive|cypress|mount1|mount2)/, sy: { 'far range': 0.3 }, water: 'lake' },
  desert: { hide: /env_(olive|cypress|spruce|pine|birch|far_spruce|far_pine|far_birch|tree_shadows|fern|grass|daisy|bush)/, sy: { 'env_mount1': 0.8, 'env_mount2': 0.7, 'far range': 0.6 },
    hide2: /far range/, tint: { 'env_rock': 0xe9c08f }, plain: { 'ground near': 0x9c7546, 'env_mount1': 0x8a5a35, 'env_mount2': 0x7d5230 },
    gfar: [[.34, .24, .13], [.62, .54, .42], [.78, .68, .52]] },
  winter: { hide: /env_(olive|cypress|grass|daisy|fern|bush)/, sy: { 'env_mount1': 1.6, 'env_mount2': 1.5, 'far range': 1.2 },
    plain: { 'ground near': 0xb9c2cb, 'env_mount1': 0xc9d1d8, 'env_mount2': 0xbcc5cd, 'env_rock': 0x9aa3ab }, tint: { 'far range': 0xdfe8f0 },
    gfar: [[.74, .78, .83], [.92, .95, .99], [1.02, 1.05, 1.08]] },
  olive: { hide: /env_(spruce|pine|birch|far_spruce|far_pine|far_birch|tree_shadows|fern|daisy)/, grove: true, sy: { 'far range': 0.8 },
    tint: { 'env_grass': 0xd6c48a, 'env_bush': 0xcfc79a, 'env_mount': 0xd8c497, 'far range': 0xeadbb6 }, gfar: [[.30, .26, .14], [.70, .66, .46], [.92, .86, .62]] }
};
function applyPlace() {
  if (!three) return; var P = placeInit(), cfg = PLACE_SET[S.place] || {}, Tt = three.THREE;
  var w = cfg.water ? P[cfg.water] : null, m4 = new Tt.Matrix4(), p = new Tt.Vector3(), zero = new Tt.Matrix4().makeScale(0, 0, 0);
  P.sea.visible = P.sand.visible = w === P.sea; P.lake.visible = w === P.lake;
  (P.grove || []).forEach(function (g) { g.visible = !!cfg.grove; });
  if (P.gu) { var g3 = cfg.gfar || [[.10, .15, .044], [.52, .83, .42], [.92, 1.19, .83]]; ['uGF', 'uGA', 'uGB'].forEach(function (k, i) { P.gu[k].value.set(g3[i][0], g3[i][1], g3[i][2]); }); }
  P.items.forEach(function (it) {
    var o = it.o, nm = it.key;
    o.visible = it.vis && !(cfg.hide && cfg.hide.test(nm)) && !(cfg.hide2 && cfg.hide2.test(nm));
    var k = Object.keys(cfg.sy || {}).filter(function (x) { return nm.indexOf(x) >= 0; })[0];
    o.scale.y = it.sy * (k ? cfg.sy[k] : 1);
    if (it.col) { var t = Object.keys(cfg.tint || {}).filter(function (x) { return nm.indexOf(x) >= 0; })[0], f = Object.keys(cfg.plain || {}).filter(function (x) { return nm.indexOf(x) >= 0; })[0];
      o.material.color.copy(it.col); if (t) o.material.color.multiply(new Tt.Color(cfg.tint[t]));
      var mp = f ? null : it.map; if (o.material.map !== mp) { o.material.map = mp; o.material.needsUpdate = true; } if (f) o.material.color.set(cfg.plain[f]); }
    if (it.m) {
      o.instanceMatrix.array.set(it.m);
      if (w) { o.updateMatrixWorld();
        for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); p.setFromMatrixPosition(m4.clone().premultiply(o.matrixWorld));
          var a = p.x * P.d.x + p.z * P.d.y, l = Math.abs(p.x * P.d.y - p.z * P.d.x);
          if (a > w.userData.near - (w === P.sea ? 14 : 4) && a < w.userData.far + (w === P.sea ? 30 : 0) && l < w.userData.w / 2 + 6) o.setMatrixAt(i, zero); } }
      o.instanceMatrix.needsUpdate = true; if (o.computeBoundingSphere) o.computeBoundingSphere();
    }
  });
  three.dirty();
}
function apply3D() { if (!three) return; applyWalls(); applyModule(); applyGlass(); applyPlace(); redraw(); }

// keep the house in the visible part of the screen (panel on the right / sheet at the bottom)
function offset() {
  if (!three) return; var c = three.camera, W = innerWidth, H = innerHeight, mob = W <= 820;
  var sheet = document.getElementById('cfg').getBoundingClientRect();
  if (mob) { c.setViewOffset(W, H, 0, Math.round((H - sheet.top) / 2), W, H); c.zoom = sheet.top < H * 0.6 ? 0.62 : 0.85; }
  else { c.setViewOffset(W, H, 200, 0, W, H); c.zoom = 1; }
  c.updateProjectionMatrix(); three.dirty();
}

// ---------------------------------------------------------------- panel
function h(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
function cartHtml() {
  var cart = cartGet(); if (!cart.length) return '';
  var O = orderOf(cart);
  return '<div class="sec cart" id="cfg-cart"><div class="st">' + T.order + '<em>' + houses(O.n) + (O.pct ? ' · −' + O.pct + '%' : '') + '</em></div>' +
    cart.map(function (it, i) { return '<div class="ci"><div><b>' + it.label + '</b><small>' + it.opts + '</small><span>' + fmt(it.unit) + ' ' + T.perHouse + '</span></div>' +
      '<div class="cq"><button type="button" data-c="' + i + '" data-a="-1" aria-label="' + T.less + '">−</button><b>' + it.qty + '</b><button type="button" data-c="' + i + '" data-a="1" aria-label="' + T.more + '">+</button><button type="button" class="x" data-c="' + i + '" data-a="x" aria-label="' + T.remove + '">×</button></div></div>'; }).join('') +
    '<button type="button" class="clr" data-a="clear">' + T.clear + '</button></div>';
}
function render() {
  var el = document.getElementById('cfg');
  var g = GLASS.filter(function (x) { return x.id === S.glass; })[0];
  var montPrice = { crew: fmt(MD.mont) + (S.module && !MD.arc ? ' + ' + fmt(COMMON.moduleInstall) : ''), chef: fmt(COMMON.chef), self: fmt(0) };
  var models = Object.keys(MODELS).map(function (k) { var m = MODELS[k]; return '<button class="chip' + (k === M_ID ? ' on' : '') + '" data-m="' + k + '">' + m.label + '<small>' + (m.area ? (LANG === 'en' ? String(m.area) : String(m.area).replace('.', ',')) + ' m²' : T.arch) + '</small></button>'; }).join('');
  var walls = MD.arc ? '' :
    '<div class="sec"><div class="st">' + T.walls + '<em>+' + fmt(MD.wall) + ' ' + T.perWall + '</em></div><div class="chips" data-k="walls">' +
      [2, 3, 4].map(function (n) { return '<button class="chip' + (S.walls === n ? ' on' : '') + '" data-v="' + n + '">' + n + ' ' + T.of4 + '<small>' + (n === 2 ? T.std : '+' + fmt(MD.wall * (n - 2))) + '</small></button>'; }).join('') +
    '</div><div class="note">' + T.wallsNote + '</div></div>';
  var inter = MD.arc ?
    '<div class="sec"><div class="st">' + T.interior + '</div><div class="row' + (S.module ? ' on' : '') + '" data-t="module"><div><b>' + T.plan + '</b><small>' + T.planSub + ' · +' + fmt(COMMON.arcPlan) + '</small></div><i class="tg"></i></div>' +
      '<div class="note">' + (S.module ? T.planOn : T.planOff) + '</div></div>' :
    '<div class="sec"><div class="st">' + T.interior + '</div><div class="row' + (S.module ? ' on' : '') + '" data-t="module"><div><b>' + MODNAME + '</b><small>' + T.modSub + ' · +' + fmt(COMMON.module) + '</small></div><i class="tg"></i></div>' +
      '<div class="note">' + (S.module ? T.modOn : T.modOff) + '</div></div>';
  el.querySelector('h1').textContent = MD.arc ? T.titleArc : T.title + ' ' + MD.label;
  el.querySelector('.tog').textContent = el.classList.contains('min') ? T.expand : T.collapse;
  el.querySelector('.sc').innerHTML =
    '<div class="sec"><div class="st">' + T.model + '<em>' + fmt(MD.kit) + '</em></div><div class="chips" data-k="model">' + models + '</div>' +
      '<div class="note">' + T.kitNote + '</div></div>' +
    '<div class="sec"><div class="st">' + T.qty + '<em>' + T.qtyEm + '</em></div><div class="qty"><button type="button" data-q="-1" aria-label="' + T.less + '">−</button><b>' + S.qty + '</b><button type="button" data-q="1" aria-label="' + T.more + '">+</button><span>' + (discPct(S.qty) ? T.qtyAt(discPct(S.qty), S.qty) : T.qtyFrom) + '</span></div>' +
      '<div class="note">' + T.qtyNote + '</div></div>' +
    walls + inter + (MD.arc ? '<div class="sec"><div class="st">' + T.wheelsT + '</div><div class="row' + (S.wheels ? ' on' : '') + '" data-t="wheels"><div><b>' + T.wheels + '</b><small>' + T.wheelsSub + ' · ' + T.ask + '</small></div><i class="tg"></i></div>' +
      (S.wheels ? '<div class="note">' + T.wheelsNote + '</div><a class="wcta" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(T.wheelsMsg) + '">' + T.wheelsCta + ' →</a>' : '') + '</div>' : '') +
    '<div class="sec"><div class="st">' + T.glazing + '</div><div class="sw" data-k="glass">' +
      GLASS.map(function (x) { return '<button class="' + (S.glass === x.id ? 'on' : '') + '" data-v="' + x.id + '" title="' + x.name + '" aria-label="' + x.name + '"><i style="background:' + x.c + '"></i></button>'; }).join('') +
    '</div><div class="note">' + g.name + ' · ' + (g.std ? T.glassStd : T.glassOpt) + '</div>' +
      '<div class="row' + (S.triple ? ' on' : '') + '" data-t="triple"><div><b>' + T.triple + '</b><small>' + T.tripleSub + ' · ≈ +' + fmt(tripleCost()) + '</small></div><i class="tg"></i></div></div>' +
    '<div class="sec"><div class="st">' + T.mont + '</div><div class="opt" data-k="mont">' +
      MONT.map(function (x) { return '<button class="' + (S.mont === x.id ? 'on' : '') + '" data-v="' + x.id + '"><div><b>' + x.name + '</b><small>' + x.sub + '</small></div><span>' + montPrice[x.id] + '</span></button>'; }).join('') +
    '</div></div>' +
    '<div class="sec"><div class="st">' + T.found + '</div><div class="note" style="margin-top:10px;color:#E6E0D6">' + T.foundNote + '</div></div>' +
    '<div class="sec" style="border:0"><div class="st">' + T.place + '</div><div class="chips" data-k="place">' +
      PLACES.map(function (x) { return '<button class="chip' + (S.place === x.id ? ' on' : '') + '" data-v="' + x.id + '"' + (x.on ? '' : ' disabled') + '>' + x.name + (x.on ? '' : '<small>' + T.soon + '</small>') + '</button>'; }).join('') +
    '</div></div>' + cartHtml();
  var cart = cartGet(), cur = currentItem(), items = cart.length ? cart : [cur], O = orderOf(items), L = lines();
  var rows = cart.length
    ? cart.map(function (it) { return '<div><span>' + it.qty + ' × ' + it.label + '</span><span>' + fmt(it.unit * it.qty) + '</span></div>'; }).join('')
    : L.map(function (l) { return '<div><span>' + l[0] + '</span><span>' + (l[1] == null ? T.ask : fmt(l[1])) + '</span></div>'; }).join('') + (S.qty > 1 ? '<div><span>× ' + houses(S.qty) + '</span><span>' + fmt(O.sub) + '</span></div>' : '');
  if (O.pct) rows += '<div class="dl"><span>' + T.disc(O.pct) + '</span><span>−' + fmt(O.disc) + '</span></div>';
  rows += '<div><span>' + T.delivery + '</span><span>' + fmt(O.delivery) + '</span></div>';
  el.querySelector('.lines').innerHTML = rows;
  el.querySelector('.tot small').innerHTML = (cart.length ? T.totOrder(O.n) : T.tot) + '<br>' + T.exVat;
  el.querySelector('.tot b').textContent = fmt(O.total);
  el.querySelector('.add').textContent = cart.length ? T.addMore(S.qty, MD.label) : T.add;
  el.querySelector('.wa').textContent = cart.length ? T.waOrder : T.waOne;
  el.querySelector('.disc').textContent = T.note;
  var place = PLACES.filter(function (x) { return x.id === S.place; })[0].name;
  var msg = T.msgHi + '\n' + items.map(function (it, i) { return (i + 1) + ') ' + it.qty + ' × ' + it.label + ' — ' + fmt(it.unit) + ' ' + T.perHouse + (it.ask ? ' + ' + T.msgAskGlass : '') + '\n   ' + it.opts; }).join('\n') +
    '\n' + T.msgAll + ': ' + houses(O.n) + ', ' + fmt(O.sub) + (O.pct ? '\n' + T.disc(O.pct) + ': −' + fmt(O.disc) : '') + '\n' + T.msgDel + ' ' + fmt(O.delivery) + ' ' + T.msgDel2 +
    '\n' + T.msgTot + ': ' + fmt(O.total) + ' ' + T.exVat + '\n' + T.msgPlace + ': ' + place;
  el.querySelector('.wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  try { history.replaceState(null, '', urlOf(M_ID)); } catch (e) {}
}
function toast(t) { var d = h('div', { class: 'cfg-toast' }, t); document.body.appendChild(d); setTimeout(function () { d.classList.add('out'); }, 1800); setTimeout(function () { d.remove(); }, 2400); }
function build() {
  document.documentElement.lang = LANG;
  document.title = 'OMSPACE · ' + (MD.arc ? T.titleArc : T.title + ' ' + MD.label);
  var el = h('aside', { id: 'cfg' },
    '<div class="hd"><div><div class="brand">OMSPACE</div><h1></h1></div><button class="tog" type="button"></button></div>' +
    '<div class="sc"></div>' +
    '<div class="ft"><div class="lines"></div><div class="tot"><small></small><b></b></div>' +
    '<button type="button" class="add"></button>' +
    '<a class="wa" target="_blank" rel="noopener"></a>' +
    '<div class="disc"></div></div>');
  document.body.appendChild(el); document.body.classList.add('cfg');
  el.addEventListener('click', function (e) {
    var mb = e.target.closest('button[data-m]');
    if (mb) { if (mb.dataset.m !== M_ID) location.href = HOME + '?m=' + mb.dataset.m + '&lang=' + LANG + '#place=' + S.place; return; }
    var q = e.target.closest('button[data-q]');
    if (q) { S.qty = Math.max(1, Math.min(99, S.qty + (+q.dataset.q))); render(); return; }
    if (e.target.closest('button.add')) {
      var cart = cartGet(), it = currentItem(), same = cart.filter(function (c) { return c.m === it.m && c.opts === it.opts; })[0];
      if (same) same.qty += it.qty; else cart.push(it);
      cartSet(cart); S.qty = 1; render(); toast(T.added + ': ' + it.qty + ' × ' + it.label);
      var cc = document.getElementById('cfg-cart'); if (cc) cc.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return;
    }
    var cb = e.target.closest('button[data-a]');
    if (cb) {
      var c2 = cartGet(), a = cb.dataset.a, i2 = +cb.dataset.c;
      if (a === 'clear') c2 = []; else if (a === 'x') c2.splice(i2, 1); else { c2[i2].qty = Math.max(1, c2[i2].qty + (+a)); }
      cartSet(c2); render(); return;
    }
    var b = e.target.closest('button[data-v],.row[data-t]'); if (!b || b.disabled) return;
    if (b.dataset.t) S[b.dataset.t] = !S[b.dataset.t];
    else { var k = b.parentNode.dataset.k, v = b.dataset.v; S[k] = k === 'walls' ? +v : v; }
    render(); apply3D();
  });
  el.querySelector('.tog').onclick = function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? T.expand : T.collapse; setTimeout(offset, 320); };
  render();
}
build();
when3D(function (o) {
  three = o; wallMats(); if (!MD.arc) stripFurniture(); if (MD.entrance) clearEntrance(); if (MD.turn) turnHouse();
  clearTrees(); apply3D(); offset(); addEventListener('resize', function () { setTimeout(offset, 50); });
});
})();
