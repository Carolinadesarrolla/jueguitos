export interface RussianLetterItem {
    id: string;
    char: string;
    cirilicUpper: string;
    cirilicLower: string;
    latin: string;
}

export interface RussianWordItem {
    id: string;
    word: string;
    latin: string;
    meanings: Record<string, string>;
}

export const russianAlphabet: RussianLetterItem[] = [
    { id: "a", char: "А а", cirilicUpper: "А", cirilicLower: "а", latin: "a" },
    { id: "b", char: "Б б", cirilicUpper: "Б", cirilicLower: "б", latin: "b" },
    { id: "v", char: "В в", cirilicUpper: "В", cirilicLower: "в", latin: "v" },
    { id: "g", char: "Г г", cirilicUpper: "Г", cirilicLower: "г", latin: "g" },
    { id: "d", char: "Д д", cirilicUpper: "Д", cirilicLower: "д", latin: "d" },
    { id: "ye", char: "Е е", cirilicUpper: "Е", cirilicLower: "е", latin: "ye" },
    { id: "yo", char: "Ё ё", cirilicUpper: "Ё", cirilicLower: "ё", latin: "yo" },
    { id: "zh", char: "Ж ж", cirilicUpper: "Ж", cirilicLower: "ж", latin: "zh" },
    { id: "z", char: "З з", cirilicUpper: "З", cirilicLower: "з", latin: "z" },
    { id: "i", char: "И и", cirilicUpper: "И", cirilicLower: "и", latin: "i" },
    { id: "y", char: "Й й", cirilicUpper: "Й", cirilicLower: "й", latin: "y" },
    { id: "k", char: "К к", cirilicUpper: "К", cirilicLower: "к", latin: "k" },
    { id: "l", char: "Л л", cirilicUpper: "Л", cirilicLower: "л", latin: "l" },
    { id: "m", char: "М м", cirilicUpper: "М", cirilicLower: "м", latin: "m" },
    { id: "n", char: "Н н", cirilicUpper: "Н", cirilicLower: "н", latin: "n" },
    { id: "o", char: "О о", cirilicUpper: "О", cirilicLower: "о", latin: "o" },
    { id: "p", char: "П п", cirilicUpper: "П", cirilicLower: "п", latin: "p" },
    { id: "r", char: "Р р", cirilicUpper: "Р", cirilicLower: "р", latin: "r" },
    { id: "s", char: "С с", cirilicUpper: "С", cirilicLower: "с", latin: "s" },
    { id: "t", char: "Т т", cirilicUpper: "Т", cirilicLower: "т", latin: "t" },
    { id: "u", char: "У у", cirilicUpper: "У", cirilicLower: "у", latin: "u" },
    { id: "f", char: "Ф ф", cirilicUpper: "Ф", cirilicLower: "ф", latin: "f" },
    { id: "kh", char: "Х х", cirilicUpper: "Х", cirilicLower: "х", latin: "kh" },
    { id: "ts", char: "Ц ц", cirilicUpper: "Ц", cirilicLower: "ц", latin: "ts" },
    { id: "ch", char: "Ч ч", cirilicUpper: "Ч", cirilicLower: "ч", latin: "ch" },
    { id: "sh", char: "Ш ш", cirilicUpper: "Ш", cirilicLower: "ш", latin: "sh" },
    { id: "shch", char: "Щ щ", cirilicUpper: "Щ", cirilicLower: "щ", latin: "shch" },
    { id: "hard", char: "Ъ ъ", cirilicUpper: "Ъ", cirilicLower: "ъ", latin: "-" },
    { id: "yery", char: "Ы ы", cirilicUpper: "Ы", cirilicLower: "ы", latin: "y" },
    { id: "soft", char: "Ь ь", cirilicUpper: "Ь", cirilicLower: "ь", latin: "'" },
    { id: "e", char: "Э э", cirilicUpper: "Э", cirilicLower: "э", latin: "e" },
    { id: "yu", char: "Ю ю", cirilicUpper: "Ю", cirilicLower: "ю", latin: "yu" },
    { id: "ya", char: "Я я", cirilicUpper: "Я", cirilicLower: "я", latin: "ya" },
];

export const russianWords: RussianWordItem[] = [
    { id: "w1", word: "привет", latin: "privet", meanings: { es: "hola", de: "Hallo", pl: "cześć", pt: "olá", uk: "привіт", ru: "привет", en: "hello" } },
    { id: "w2", word: "спасибо", latin: "spasibo", meanings: { es: "gracias", de: "Danke", pl: "dziękuję", pt: "obrigado", uk: "дякую", ru: "спасибо", en: "thank you" } },
    { id: "w3", word: "да", latin: "da", meanings: { es: "sí", de: "ja", pl: "tak", pt: "sim", uk: "так", ru: "да", en: "yes" } },
    { id: "w4", word: "нет", latin: "net", meanings: { es: "no", de: "nein", pl: "nie", pt: "não", uk: "ні", ru: "нет", en: "no" } },
    { id: "w5", word: "пожалуйста", latin: "pozhaluysta", meanings: { es: "por favor / de nada", de: "bitte", pl: "proszę", pt: "por favor / de nada", uk: "будь ласка", ru: "пожалуйста", en: "please / you're welcome" } },
    { id: "w6", word: "хорошо", latin: "khorosho", meanings: { es: "bien / de acuerdo", de: "gut / okay", pl: "dobrze / w porządku", pt: "bem / ok", uk: "добре", ru: "хорошо", en: "good / okay" } },
    { id: "w7", word: "здравствуйте", latin: "zdravstvuyte", meanings: { es: "hola (formal)", de: "Hallo (formal)", pl: "dzień dobry", pt: "olá (formal)", uk: "вітання", ru: "здравствуйте", en: "hello (formal)" } },
    { id: "w8", word: "до свидания", latin: "do svidaniya", meanings: { es: "adiós", de: "auf Wiedersehen", pl: "do widzenia", pt: "adeus", uk: "до побачення", ru: "до свидания", en: "goodbye" } },
    { id: "w9", word: "друг", latin: "drug", meanings: { es: "amigo", de: "Freund", pl: "przyjaciel", pt: "amigo", uk: "друг", ru: "друг", en: "friend" } },
    { id: "w10", word: "книга", latin: "kniga", meanings: { es: "libro", de: "Buch", pl: "książka", pt: "livro", uk: "книга", ru: "книга", en: "book" } },
    { id: "w11", word: "вода", latin: "voda", meanings: { es: "agua", de: "Wasser", pl: "woda", pt: "água", uk: "вода", ru: "вода", en: "water" } },
    { id: "w12", word: "хлеб", latin: "khleb", meanings: { es: "pan", de: "Brot", pl: "chleb", pt: "pão", uk: "хліб", ru: "хлеб", en: "bread" } },
    { id: "w13", word: "молоко", latin: "moloko", meanings: { es: "leche", de: "Milch", pl: "mleko", pt: "leite", uk: "молоко", ru: "молоко", en: "milk" } },
    { id: "w14", word: "чай", latin: "chay", meanings: { es: "té", de: "Tee", pl: "herbata", pt: "chá", uk: "чай", ru: "чай", en: "tea" } },
    { id: "w15", word: "кофе", latin: "kofe", meanings: { es: "café", de: "Kaffee", pl: "kawa", pt: "café", uk: "кава", ru: "кофе", en: "coffee" } },
    { id: "w16", word: "дом", latin: "dom", meanings: { es: "casa", de: "Haus", pl: "dom", pt: "casa", uk: "дім", ru: "дом", en: "house" } },
    { id: "w17", word: "город", latin: "gorod", meanings: { es: "ciudad", de: "Stadt", pl: "miasto", pt: "cidade", uk: "місто", ru: "город", en: "city" } },
    { id: "w18", word: "семья", latin: "semya", meanings: { es: "familia", de: "Familie", pl: "rodzina", pt: "família", uk: "сім'я", ru: "семья", en: "family" } },
    { id: "w19", word: "метро", latin: "metro", meanings: { es: "metro", de: "U-Bahn", pl: "metro", pt: "metrô", uk: "метро", ru: "метро", en: "subway / metro" } },
    { id: "w20", word: "улица", latin: "ulitsa", meanings: { es: "calle", de: "Straße", pl: "ulica", pt: "rua", uk: "вулиця", ru: "улица", en: "street" } },
    { id: "w21", word: "работа", latin: "rabota", meanings: { es: "trabajo", de: "Arbeit", pl: "praca", pt: "trabalho", uk: "робота", ru: "работа", en: "work" } },
    { id: "w22", word: "любовь", latin: "lyubov", meanings: { es: "amor", de: "Liebe", pl: "miłość", pt: "amor", uk: "любов", ru: "любовь", en: "love" } },
    { id: "w23", word: "жизнь", latin: "zhizn", meanings: { es: "vida", de: "Leben", pl: "życie", pt: "vida", uk: "життя", ru: "жизнь", en: "life" } },
    { id: "w24", word: "человек", latin: "chelovek", meanings: { es: "persona / hombre", de: "Mensch", pl: "człowiek", pt: "pessoa / homem", uk: "людина", ru: "человек", en: "person" } },
    { id: "w25", word: "утро", latin: "utro", meanings: { es: "mañana", de: "Morgen", pl: "poranek", pt: "manhã", uk: "ранок", ru: "утро", en: "morning" } },
    { id: "w26", word: "день", latin: "den", meanings: { es: "día", de: "Tag", pl: "dzień", pt: "dia", uk: "день", ru: "день", en: "day" } },
    { id: "w27", word: "вечер", latin: "vecher", meanings: { es: "tarde / noche", de: "Abend", pl: "wieczór", pt: "tarde / noite", uk: "вечір", ru: "вечер", en: "evening" } },
    { id: "w28", word: "ночь", latin: "noch", meanings: { es: "noche", de: "Nacht", pl: "noc", pt: "noite", uk: "ніч", ru: "ночь", en: "night" } },
    { id: "w29", word: "школа", latin: "shkola", meanings: { es: "escuela", de: "Schule", pl: "szkoła", pt: "escola", uk: "школа", ru: "школа", en: "school" } },
    { id: "w30", word: "солнце", latin: "solntse", meanings: { es: "sol", de: "Sonne", pl: "słońce", pt: "sol", uk: "сонце", ru: "солнце", en: "sun" } },
    { id: "w31", word: "страна", latin: "strana", meanings: { es: "país", de: "Land", pl: "kraj", pt: "país", uk: "країна", ru: "страна", en: "country" } },
    { id: "w32", word: "время", latin: "vremya", meanings: { es: "tiempo", de: "Zeit", pl: "czas", pt: "tempo", uk: "час", ru: "время", en: "time" } },
    { id: "w33", word: "ресторан", latin: "restoran", meanings: { es: "restaurante", de: "Restaurant", pl: "restauracja", pt: "restaurante", uk: "ресторан", ru: "ресторан", en: "restaurant" } },
    { id: "w34", word: "билет", latin: "bilet", meanings: { es: "billete / boleto", de: "Ticket", pl: "bilet", pt: "bilhete", uk: "квиток", ru: "билет", en: "ticket" } },
    { id: "w35", word: "собака", latin: "sobaka", meanings: { es: "perro", de: "Hund", pl: "pies", pt: "cachorro", uk: "собака", ru: "собака", en: "dog" } },
    { id: "w36", word: "кошка", latin: "koshka", meanings: { es: "gato", de: "Katze", pl: "kot", pt: "gato", uk: "кішка", ru: "кошка", en: "cat" } },
    { id: "w37", word: "яблоко", latin: "yabloko", meanings: { es: "manzana", de: "Apfel", pl: "jabłko", pt: "maçã", uk: "яблуко", ru: "яблоко", en: "apple" } },
    { id: "w38", word: "один", latin: "odin", meanings: { es: "uno", de: "eins", pl: "jeden", pt: "um", uk: "один", ru: "один", en: "one" } },
    { id: "w39", word: "два", latin: "dva", meanings: { es: "dos", de: "zwei", pl: "dwa", pt: "dois", uk: "два", ru: "два", en: "two" } },
    { id: "w40", word: "три", latin: "tri", meanings: { es: "tres", de: "drei", pl: "trzy", pt: "três", uk: "три", ru: "три", en: "three" } },
    { id: "w41", word: "достопримечательность", latin: "dostoprimechatelnost", meanings: { es: "atracción turística", de: "Sehenswürdigkeit", pl: "atrakcja turystyczna", pt: "ponto turístico", uk: "визначна пам'ятка", ru: "достопримечательность", en: "landmark / attraction" } },
    { id: "w42", word: "чувство", latin: "chuvstvo", meanings: { es: "sentimiento", de: "Gefühl", pl: "uczucie", pt: "sentimento", uk: "почуття", ru: "чувство", en: "feeling" } },
    { id: "w43", word: "объявление", latin: "obyavleniye", meanings: { es: "anuncio / aviso", de: "Ankündigung", pl: "ogłoszenie", pt: "anúncio", uk: "оголошення", ru: "объявление", en: "announcement" } },
    { id: "w44", word: "путешествие", latin: "puteshestviye", meanings: { es: "viaje", de: "Reise", pl: "podróż", pt: "viagem", uk: "подорож", ru: "путешествие", en: "trip / journey" } },
    { id: "w45", word: "произношение", latin: "proiznosheniye", meanings: { es: "pronunciación", de: "Aussprache", pl: "wymowa", pt: "pronúncia", uk: "вимова", ru: "произношение", en: "pronunciation" } },
    { id: "w46", word: "счастье", latin: "schastye", meanings: { es: "felicidad", de: "Glück", pl: "szczęście", pt: "felicidade", uk: "щастя", ru: "счастье", en: "happiness" } },
    { id: "w47", word: "удовольствие", latin: "udovolstviye", meanings: { es: "placer", de: "Vergnügen", pl: "przyjemność", pt: "prazer", uk: "задоволення", ru: "удовольствие", en: "pleasure" } },
    { id: "w48", word: "борщ", latin: "borshch", meanings: { es: "borsch (sopa)", de: "Borschtsch", pl: "barszcz", pt: "borscht", uk: "борщ", ru: "борщ", en: "borscht (soup)" } },
    { id: "w49", word: "дождь", latin: "dozhd", meanings: { es: "lluvia", de: "Regen", pl: "deszcz", pt: "chuva", uk: "дощ", ru: "дождь", en: "rain" } },
    { id: "w50", word: "государство", latin: "gosudarstvo", meanings: { es: "estado / nación", de: "Staat", pl: "państwo", pt: "estado", uk: "держава", ru: "государство", en: "state / nation" } },
];

export const russianKeyboardRows: string[][] = [
    ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х"],
    ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
    ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю", "ё", "ъ"],
];
