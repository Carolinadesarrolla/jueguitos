export interface ArabicLetterItem {
    id: string;
    char: string;
    isolated: string;
    initial: string;
    medial: string;
    final: string;
    latin: string;
    name: string;
}

export interface ArabicWordItem {
    id: string;
    word: string;
    latin: string;
    meanings: Record<string, string>;
    breakdown: string;
}

export const arabicAlphabet: ArabicLetterItem[] = [
    { id: "alif", char: "ا", isolated: "ا", initial: "ا", medial: "ـا", final: "ـا", latin: "a", name: "Alif" },
    { id: "ba", char: "ب", isolated: "ب", initial: "بـ", medial: "ـبـ", final: "ـب", latin: "b", name: "Bāʾ" },
    { id: "ta", char: "ت", isolated: "ت", initial: "تـ", medial: "ـتـ", final: "ـت", latin: "t", name: "Tāʾ" },
    { id: "tha", char: "ث", isolated: "ث", initial: "ثـ", medial: "ـثـ", final: "ـث", latin: "th", name: "Thāʾ" },
    { id: "jim", char: "ج", isolated: "ج", initial: "جـ", medial: "ـجـ", final: "ـج", latin: "j", name: "Jīm" },
    { id: "ha_hard", char: "ح", isolated: "ح", initial: "حـ", medial: "ـحـ", final: "ـح", latin: "ḥ", name: "Ḥāʾ" },
    { id: "kha", char: "خ", isolated: "خ", initial: "خـ", medial: "ـخـ", final: "ـخ", latin: "kh", name: "Khāʾ" },
    { id: "dal", char: "د", isolated: "د", initial: "د", medial: "ـد", final: "ـد", latin: "d", name: "Dāl" },
    { id: "dhal", char: "ذ", isolated: "ذ", initial: "ذ", medial: "ـذ", final: "ـذ", latin: "dh", name: "Dhāl" },
    { id: "ra", char: "ر", isolated: "ر", initial: "ر", medial: "ـر", final: "ـر", latin: "r", name: "Rāʾ" },
    { id: "zayn", char: "ز", isolated: "ز", initial: "ز", medial: "ـز", final: "ـز", latin: "z", name: "Zāy" },
    { id: "sin", char: "س", isolated: "س", initial: "سـ", medial: "ـسـ", final: "ـس", latin: "s", name: "Sīn" },
    { id: "shin", char: "ش", isolated: "ش", initial: "شـ", medial: "ـشـ", final: "ـش", latin: "sh", name: "Shīn" },
    { id: "sad", char: "ص", isolated: "ص", initial: "صـ", medial: "ـصـ", final: "ـص", latin: "ṣ", name: "Ṣād" },
    { id: "dad", char: "ض", isolated: "ض", initial: "ضـ", medial: "ـضـ", final: "ـض", latin: "ḍ", name: "Ḍād" },
    { id: "ta_emphatic", char: "ط", isolated: "ط", initial: "طـ", medial: "ـطـ", final: "ـط", latin: "ṭ", name: "Ṭāʾ" },
    { id: "za_emphatic", char: "ظ", isolated: "ظ", initial: "ظـ", medial: "ـظـ", final: "ـظ", latin: "ẓ", name: "Ẓāʾ" },
    { id: "ayn", char: "ع", isolated: "ع", initial: "عـ", medial: "ـعـ", final: "ـع", latin: "ʿ", name: "ʿAyn" },
    { id: "ghayn", char: "غ", isolated: "غ", initial: "غـ", medial: "ـغـ", final: "ـغ", latin: "gh", name: "Ghayn" },
    { id: "fa", char: "ف", isolated: "ف", initial: "فـ", medial: "ـفـ", final: "ـف", latin: "f", name: "Fāʾ" },
    { id: "qaf", char: "ق", isolated: "ق", initial: "قـ", medial: "ـقـ", final: "ـق", latin: "q", name: "Qāf" },
    { id: "kaf", char: "ك", isolated: "ك", initial: "كـ", medial: "ـكـ", final: "ـك", latin: "k", name: "Kāf" },
    { id: "lam", char: "ل", isolated: "ل", initial: "لـ", medial: "ـلـ", final: "ـل", latin: "l", name: "Lām" },
    { id: "mim", char: "م", isolated: "م", initial: "مـ", medial: "ـمـ", final: "ـم", latin: "m", name: "Mīm" },
    { id: "nun", char: "ن", isolated: "ن", initial: "نـ", medial: "ـنـ", final: "ـن", latin: "n", name: "Nūn" },
    { id: "ha", char: "ه", isolated: "ه", initial: "هـ", medial: "ـهـ", final: "ـه", latin: "h", name: "Hāʾ" },
    { id: "waw", char: "و", isolated: "و", initial: "و", medial: "ـو", final: "ـو", latin: "w", name: "Wāw" },
    { id: "ya", char: "ي", isolated: "ي", initial: "يـ", medial: "ـيـ", final: "ـي", latin: "y", name: "Yāʾ" },
    { id: "hamza", char: "ء", isolated: "ء", initial: "ء", medial: "ء", final: "ء", latin: "'", name: "Hamza" },
    { id: "ta_marbuta", char: "ة", isolated: "ة", initial: "—", medial: "—", final: "ـة", latin: "t/h", name: "Tāʾ marbūṭah" },
    { id: "alif_maqsura", char: "ى", isolated: "ى", initial: "—", medial: "—", final: "ـى", latin: "ā", name: "Alif maqṣūrah" },
];

export const arabicWords: ArabicWordItem[] = [
    { id: "w1", word: "مَرْحَبًا", latin: "marhaban", meanings: { es: "hola", de: "Hallo", pl: "cześć", pt: "olá", uk: "привіт", ru: "привет", en: "hello" }, breakdown: "م + ر + ح + ب + ا" },
    { id: "w2", word: "شُكْرًا", latin: "shukran", meanings: { es: "gracias", de: "Danke", pl: "dziękuję", pt: "obrigado", uk: "дякую", ru: "спасибо", en: "thank you" }, breakdown: "ش + ك + ر + ا" },
    { id: "w3", word: "نَعَمْ", latin: "na'am", meanings: { es: "sí", de: "ja", pl: "tak", pt: "sim", uk: "так", ru: "да", en: "yes" }, breakdown: "ن + ع + م" },
    { id: "w4", word: "لَا", latin: "la", meanings: { es: "no", de: "nein", pl: "nie", pt: "não", uk: "ні", ru: "нет", en: "no" }, breakdown: "ل + ا" },
    { id: "w5", word: "مِنْ فَضْلِكَ", latin: "min fadlik", meanings: { es: "por favor (a hombre)", de: "bitte (m)", pl: "proszę (m)", pt: "por favor (m)", uk: "будь ласка (м)", ru: "пожалуйста (к мужчине)", en: "please (to a man)" }, breakdown: "م + ن + ف + ض + ل + ك" },
    { id: "w6", word: "بِخَيْر", latin: "bikhayr", meanings: { es: "bien", de: "gut / okay", pl: "dobrze", pt: "bem", uk: "добре", ru: "хорошо", en: "well / fine" }, breakdown: "ب + خ + ي + ر" },
    { id: "w7", word: "أَهْلًا", latin: "ahlan", meanings: { es: "hola / bienvenido", de: "Willkommen / Hallo", pl: "witaj", pt: "olá / bem-vindo", uk: "привіт", ru: "привет", en: "hello / welcome" }, breakdown: "أ + ه + ل + ا" },
    { id: "w8", word: "مَعَ السَّلَامَة", latin: "ma'a salama", meanings: { es: "adiós", de: "auf Wiedersehen", pl: "do widzenia", pt: "adeus", uk: "до побачення", ru: "до свидания", en: "goodbye" }, breakdown: "م + ع + ا + ل + س + ل + ا + م + ة" },
    { id: "w9", word: "صَدِيق", latin: "sadiq", meanings: { es: "amigo", de: "Freund", pl: "przyjaciel", pt: "amigo", uk: "друг", ru: "друг", en: "friend" }, breakdown: "ص + د + ي + ق" },
    { id: "w10", word: "كِتَاب", latin: "kitab", meanings: { es: "libro", de: "Buch", pl: "książka", pt: "livro", uk: "книга", ru: "книга", en: "book" }, breakdown: "ك + ت + ا + ب" },
    { id: "w11", word: "مَاء", latin: "ma'", meanings: { es: "agua", de: "Wasser", pl: "woda", pt: "água", uk: "вода", ru: "вода", en: "water" }, breakdown: "م + ا + ء" },
    { id: "w12", word: "خُبْز", latin: "khubz", meanings: { es: "pan", de: "Brot", pl: "chleb", pt: "pão", uk: "хліб", ru: "хлеб", en: "bread" }, breakdown: "خ + ب + ز" },
    { id: "w13", word: "حَلِيب", latin: "halib", meanings: { es: "leche", de: "Milch", pl: "mleko", pt: "leite", uk: "молоко", ru: "молоко", en: "milk" }, breakdown: "ح + ل + ي + ب" },
    { id: "w14", word: "شَاي", latin: "shay", meanings: { es: "té", de: "Tee", pl: "herbata", pt: "chá", uk: "чай", ru: "чай", en: "tea" }, breakdown: "ش + ا + ي" },
    { id: "w15", word: "قَهْوَة", latin: "qahwa", meanings: { es: "café", de: "Kaffee", pl: "kawa", pt: "café", uk: "кава", ru: "кофе", en: "coffee" }, breakdown: "ق + ه + و + ة" },
    { id: "w16", word: "بَيْت", latin: "bayt", meanings: { es: "casa", de: "Haus", pl: "dom", pt: "casa", uk: "дім", ru: "дом", en: "house" }, breakdown: "ب + ي + ت" },
    { id: "w17", word: "مَدِينَة", latin: "madina", meanings: { es: "ciudad", de: "Stadt", pl: "miasto", pt: "cidade", uk: "місто", ru: "город", en: "city" }, breakdown: "م + د + ي + ن + ة" },
    { id: "w18", word: "عَائِلَة", latin: "a'ila", meanings: { es: "familia", de: "Familie", pl: "rodzina", pt: "família", uk: "сім'я", ru: "семья", en: "family" }, breakdown: "ع + ا + ئ + ل + ة" },
    { id: "w19", word: "شَارِع", latin: "shari'", meanings: { es: "calle", de: "Straße", pl: "ulica", pt: "rua", uk: "вулиця", ru: "улица", en: "street" }, breakdown: "ش + ا + ر + ع" },
    { id: "w20", word: "عَمَل", latin: "amal", meanings: { es: "trabajo", de: "Arbeit", pl: "praca", pt: "trabalho", uk: "робота", ru: "работа", en: "work" }, breakdown: "ع + م + ل" },
    { id: "w21", word: "حُبّ", latin: "hubb", meanings: { es: "amor", de: "Liebe", pl: "miłość", pt: "amor", uk: "любов", ru: "любовь", en: "love" }, breakdown: "ح + ب" },
    { id: "w22", word: "حَيَاة", latin: "hayat", meanings: { es: "vida", de: "Leben", pl: "życie", pt: "vida", uk: "життя", ru: "жизнь", en: "life" }, breakdown: "ح + ي + ا + ة" },
    { id: "w23", word: "وَلَد", latin: "walad", meanings: { es: "niño / hijo", de: "Junge / Kind", pl: "chłopiec / syn", pt: "menino / filho", uk: "хлопчик", ru: "мальчик", en: "boy / son" }, breakdown: "و + ل + د" },
    { id: "w24", word: "بِنْت", latin: "bint", meanings: { es: "niña / hija", de: "Mädchen / Tochter", pl: "dziewczynka / córka", pt: "menina / filha", uk: "дівчинка", ru: "девочка", en: "girl / daughter" }, breakdown: "ب + ن + ت" },
    { id: "w25", word: "صَبَاح الْخَيْر", latin: "sabah al-khayr", meanings: { es: "buenos días", de: "Guten Morgen", pl: "dzień dobry", pt: "bom dia", uk: "доброго ранку", ru: "доброе утро", en: "good morning" }, breakdown: "ص + ب + ا + ح + ا + ل + خ + ي + ر" },
    { id: "w26", word: "مَسَاء الْخَيْر", latin: "massa' al-khayr", meanings: { es: "buenas tardes", de: "Guten Abend", pl: "dobry wieczór", pt: "boa tarde", uk: "доброго вечора", ru: "добрый вечер", en: "good evening" }, breakdown: "م + س + ا + ء + ا + ل + خ + ي + ر" },
    { id: "w27", word: "لَيْلَة سَعِيدَة", latin: "layla sa'ida", meanings: { es: "buenas noches", de: "Gute Nacht", pl: "dobranoc", pt: "boa noite", uk: "надобраніч", ru: "спокойной ночи", en: "good night" }, breakdown: "ل + ي + ل + ة + س + ع + ي + د + ة" },
    { id: "w28", word: "مَدْرَسَة", latin: "madrasa", meanings: { es: "escuela", de: "Schule", pl: "szkoła", pt: "escola", uk: "школа", ru: "школа", en: "school" }, breakdown: "م + د + ر + س + ة" },
    { id: "w29", word: "شَمْس", latin: "shams", meanings: { es: "sol", de: "Sonne", pl: "słońce", pt: "sol", uk: "сонце", ru: "солнце", en: "sun" }, breakdown: "ش + م + س" },
    { id: "w30", word: "بَلَد", latin: "balad", meanings: { es: "país", de: "Land", pl: "kraj", pt: "país", uk: "країна", ru: "страна", en: "country" }, breakdown: "ب + ل + د" },
    { id: "w31", word: "وَقْت", latin: "waqt", meanings: { es: "tiempo", de: "Zeit", pl: "czas", pt: "tempo", uk: "час", ru: "время", en: "time" }, breakdown: "و + ق + ت" },
    { id: "w32", word: "مَطْعَم", latin: "mat'am", meanings: { es: "restaurante", de: "Restaurant", pl: "restauracja", pt: "restaurante", uk: "ресторан", ru: "ресторан", en: "restaurant" }, breakdown: "م + ط + ع + م" },
    { id: "w33", word: "تَذْكِرَة", latin: "tadhkira", meanings: { es: "billete / boleto", de: "Ticket", pl: "bilet", pt: "bilhete", uk: "квиток", ru: "билет", en: "ticket" }, breakdown: "ت + ذ + ك + ر + ة" },
    { id: "w34", word: "كَلْب", latin: "kalb", meanings: { es: "perro", de: "Hund", pl: "pies", pt: "cachorro", uk: "собака", ru: "собака", en: "dog" }, breakdown: "ك + ل + ب" },
    { id: "w35", word: "قِطَّة", latin: "qitta", meanings: { es: "gato", de: "Katze", pl: "kot", pt: "gato", uk: "кішка", ru: "кошка", en: "cat" }, breakdown: "ق + ط + ة" },
    { id: "w36", word: "تُفَّاحَة", latin: "tuffaha", meanings: { es: "manzana", de: "Apfel", pl: "jabłko", pt: "maçã", uk: "яблуко", ru: "яблоко", en: "apple" }, breakdown: "ت + ف + ا + ح + ة" },
    { id: "w37", word: "وَاحِد", latin: "wahid", meanings: { es: "uno", de: "eins", pl: "jeden", pt: "um", uk: "один", ru: "один", en: "one" }, breakdown: "و + ا + ح + د" },
    { id: "w38", word: "اِثْنَان", latin: "ithnan", meanings: { es: "dos", de: "zwei", pl: "dwa", pt: "dois", uk: "два", ru: "два", en: "two" }, breakdown: "ا + ث + ن + ا + ن" },
    { id: "w39", word: "ثَلَاثَة", latin: "thalatha", meanings: { es: "tres", de: "drei", pl: "trzy", pt: "três", uk: "три", ru: "три", en: "three" }, breakdown: "ث + ل + ا + ث + ة" },
    { id: "w40", word: "أَرْبَعَة", latin: "arba'a", meanings: { es: "cuatro", de: "vier", pl: "cztery", pt: "quatro", uk: "чотири", ru: "четыре", en: "four" }, breakdown: "أ + ر + ب + ع + ة" },
    { id: "w41", word: "خَمْسَة", latin: "khamsa", meanings: { es: "cinco", de: "fünf", pl: "pięć", pt: "cinco", uk: "п'ять", ru: "пять", en: "five" }, breakdown: "خ + م + س + ة" },
    { id: "w42", word: "قَمَر", latin: "qamar", meanings: { es: "luna", de: "Mond", pl: "księżyc", pt: "lua", uk: "місяць", ru: "луна", en: "moon" }, breakdown: "ق + م + ر" },
    { id: "w43", word: "جَمِيل", latin: "jamil", meanings: { es: "hermoso", de: "schön", pl: "piękny", pt: "bonito", uk: "гарний", ru: "красивый", en: "beautiful" }, breakdown: "ج + م + ي + ل" },
    { id: "w44", word: "جَدِيد", latin: "jadid", meanings: { es: "nuevo", de: "neu", pl: "nowy", pt: "novo", uk: "новий", ru: "новый", en: "new" }, breakdown: "ج + د + ي + د" },
    { id: "w45", word: "قَدِيم", latin: "qadim", meanings: { es: "viejo / antiguo", de: "alt", pl: "stary", pt: "velho", uk: "старий", ru: "старый", en: "old / ancient" }, breakdown: "ق + د + ي + م" },
    { id: "w46", word: "كَبِير", latin: "kabir", meanings: { es: "grande", de: "groß", pl: "duży", pt: "grande", uk: "великий", ru: "большой", en: "big / large" }, breakdown: "ك + ب + ي + ر" },
    { id: "w47", word: "صَغِير", latin: "saghir", meanings: { es: "pequeño", de: "klein", pl: "mały", pt: "pequeno", uk: "маленький", ru: "маленький", en: "small" }, breakdown: "ص + غ + ي + ر" },
    { id: "w48", word: "الْيَوْم", latin: "al-yawm", meanings: { es: "hoy", de: "heute", pl: "dzisiaj", pt: "hoje", uk: "сьогодні", ru: "сегодня", en: "today" }, breakdown: "ا + ل + ي + و + م" },
    { id: "w49", word: "غَدًا", latin: "ghadan", meanings: { es: "mañana", de: "morgen", pl: "jutro", pt: "amanhã", uk: "завтра", ru: "завтра", en: "tomorrow" }, breakdown: "غ + د + ا" },
    { id: "w50", word: "كَيْفَ حَالُكَ", latin: "kayfa haluk", meanings: { es: "¿cómo estás?", de: "wie geht es dir?", pl: "jak się masz?", pt: "como estás?", uk: "як справи?", ru: "как дела?", en: "how are you?" }, breakdown: "ك + ي + ف + ح + ا + ل + ك" },
];

export const arabicKeyboardRows: string[][] = [
    ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح"],
    ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك"],
    ["ج", "د", "ذ", "ر", "ز", "ط", "ظ", "و", "ة", "ى"],
];
