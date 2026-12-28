import type { GameLanguage } from "@/components/LanguageProvider";
import type { IPAItem } from "./ipa";

export interface IPALangExample {
    lang: string; // concise code e.g. ES, EN, DE, FR, PT, PL, RU
    word: string; // word showing the sound
    ipa: string; // short transcription highlighting the sound
}

const MANNER_ARTICULATION: Record<GameLanguage, Record<string, string>> = {
    es: {
        plosive: "Cierre completo momentáneo del tracto vocal seguido de una liberación rápida del aire.",
        nasal: "El velo del paladar baja y el aire escapa continuamente por la cavidad nasal.",
        trill: "Vibración rápida y repetida de un articulador flexible contra el punto de articulación.",
        tap: "Un único golpe muscular rápido contra el punto de articulación.",
        fricative: "Estrechamiento muy próximo que genera turbulencia y fricción continua del aire.",
        lateral_fricative: "Cierre en la línea media con paso turbulento y fricativo del aire por los lados de la lengua.",
        approximant: "Acercamiento suave sin cierre ni turbulencia audible; articulación similar a una vocal.",
        lateral_approximant: "Contacto central de la lengua mientras el aire fluye suavemente por uno o ambos lados.",
    },
    en: {
        plosive: "Brief complete closure of the vocal tract followed by a rapid release of airflow.",
        nasal: "The soft palate lowers so air escapes continuously through the nasal cavity.",
        trill: "Rapid, repeated vibration of a flexible articulator against the place of articulation.",
        tap: "A single rapid muscular strike against the place of articulation.",
        fricative: "Narrow constriction creating continuous turbulent airflow and audible friction.",
        lateral_fricative: "Central closure with turbulent fricative airflow escaping past the sides of the tongue.",
        approximant: "Gentle narrowing with no audible friction; vowel-like open articulation.",
        lateral_approximant: "Central tongue contact while air flows smoothly around the sides of the tongue.",
    },
    de: {
        plosive: "Kurzer vollständiger Verschluss mit anschließender rascher Luftlösung.",
        nasal: "Das Gaumensegel senkt sich, sodass Luft durch die Nase entweicht.",
        trill: "Schnelle, mehrfache Vibration des Artikulators am Artikulationsort.",
        tap: "Ein einziger schneller Schlag gegen den Artikulationsort.",
        fricative: "Enge Verengung, die kontinuierliche Luftturbulenz erzeugt.",
        lateral_fricative: "Mittiger Verschluss mit turbulenter Luftströmung an den Zungenseiten.",
        approximant: "Sanfte Annäherung ohne Reibegeräusch.",
        lateral_approximant: "Mittiger Zungenkontakt, während Luft ruhig seitlich vorbeiströmt.",
    },
    pl: {
        plosive: "Chwilowe pełne zwarcie toru głosowego z nagłym uwolnieniem powietrza.",
        nasal: "Podniebienie miękkie opada i powietrze uchodzi przez nos.",
        trill: "Szybkie, powtarzane drgania narządu mowy w miejscu artykulacji.",
        tap: "Pojedyncze, krótkie uderzenie w miejsce artykulacji.",
        fricative: "Wąska szczelina wywołująca ciągły szum tarcia powietrza.",
        lateral_fricative: "Środkowe zwarcie z burzliwym przepływem powietrza po bokach języka.",
        approximant: "Łagodne zbliżenie narządów mowy bez słyszalnego tarcia.",
        lateral_approximant: "Środkowy kontakt języka z łagodnym przepływem powietrza bokiem.",
    },
    pt: {
        plosive: "Fechamento completo breve do trato vocal seguido de liberação rápida do ar.",
        nasal: "O véu palatino desce e o ar escapa continuamente pela cavidade nasal.",
        trill: "Vibração rápida e repetida de um articulador flexível contra o ponto de articulação.",
        tap: "Um único toque muscular rápido no ponto de articulação.",
        fricative: "Estreitamento próximo que cria turbulência e fricção contínua do ar.",
        lateral_fricative: "Fecho central com passagem turbulenta do ar pelos lados da língua.",
        approximant: "Aproximação suave sem fricção audível; articulação semelhante a uma vogal.",
        lateral_approximant: "Contacto central da língua enquanto o ar flui suavemente pelos lados.",
    },
    ru: {
        plosive: "Краткая полная смычка с быстрым взрывным выходом воздуха.",
        nasal: "Мягкое нёбо опускается, и воздух выходит через полость носа.",
        trill: "Быстрая многократная вибрация артикулятора в месте образования.",
        tap: "Один короткий удар по месту образования звука.",
        fricative: "Узкая щель, создающая непрерывный шум трения воздуха.",
        lateral_fricative: "Смычка по центру с шумным проходом воздуха по бокам языка.",
        approximant: "Плавное сближение органов речи без слышимого трения.",
        lateral_approximant: "Контакт по центру языка при свободном боковом выходе воздуха.",
    },
    uk: {
        plosive: "Коротке повне зімкнення зі швидким вибуховим виходом повітря.",
        nasal: "М’яке піднебіння опускається, і повітря виходить через порожнину носа.",
        trill: "Швидка багаторазова вібрація артикулятора у місці творення.",
        tap: "Один короткий удар у місці творення звука.",
        fricative: "Вузька щілина, що створює безперервний шум тертя повітря.",
        lateral_fricative: "Зімкнення посередині з шумним проходом повітря з боків язика.",
        approximant: "Плавне зближення органів мовлення без чутного тертя.",
        lateral_approximant: "Контакт посередині язика за вільного бокового виходу повітря.",
    },
};

const CATEGORY_NOTES: Record<GameLanguage, Partial<Record<IPAItem["category"], string>>> = {
    es: {
        vowel: "El aire fluye libremente sin obstáculos; la calidad depende de la altura y posición de la lengua y del redondeamiento labial.",
        non_pulmonic: "Se produce sin depender del flujo pulmonar saliente (aire velárico entrante, glotálico entrante o glotálico saliente).",
        other: "Articulación doble, epiglotal o simultánea situada fuera de la tabla pulmonar estándar.",
        diacritic: "Modifica el timbre, duración, fonación o punto de articulación de un símbolo base.",
        suprasegmental: "Afecta al ritmo, acento, cantidad o agrupación prosódica más allá de un sonido aislado.",
        tone: "Representa el nivel relativo o el contorno de altura tonal en lenguas tonales o entonación.",
    },
    en: {
        vowel: "Air flows freely with no obstruction; timbre is shaped by tongue height, backness, and lip rounding.",
        non_pulmonic: "Produced without outward lung airflow (velaric ingressive, glottalic ingressive, or glottalic egressive).",
        other: "Double, epiglottal, or simultaneous articulation outside the main pulmonic grid.",
        diacritic: "Modifies a base symbol's phonation, place, secondary articulation, or release.",
        suprasegmental: "Encodes stress, length, rhythm, and prosodic boundaries beyond single segments.",
        tone: "Encodes relative pitch level or contour across syllables and phrases.",
    },
    de: {
        vowel: "Freier Luftstrom ohne Hindernis; Klangfarbe durch Zungenhöhe, Zungenlage und Lippenrundung.",
        non_pulmonic: "Ohne ausströmenden Lungenluftstrom erzeugt (Klick, Implosiv oder Ejektiv).",
        other: "Doppelte, epiglottale oder simultane Artikulation außerhalb der Haupttabelle.",
        diacritic: "Verändert Phonation, Artikulationsort oder Lösung eines Grundsymbols.",
        suprasegmental: "Beschreibt Betonung, Länge und prosodische Grenzen.",
        tone: "Zeigt Tonhöhe oder Tonverlauf in Tonsprachen und Intonation.",
    },
    pl: {
        vowel: "Swobodny przepływ powietrza; barwę określa wysokość języka, położenie poziome i zaokrąglenie warg.",
        non_pulmonic: "Wytwarzane bez wydechu płucnego (mlaski, implozyjne lub ejektywne).",
        other: "Podwójna lub krtaniowo-nagłośniowa artykulacja poza główną tabelą.",
        diacritic: "Modyfikuje cechę fonetyczną symbolu podstawowego.",
        suprasegmental: "Dotyczy akcentu, iloczasu i granic prozodycznych.",
        tone: "Oznacza poziom lub kontur wysokości głosu.",
    },
    pt: {
        vowel: "O ar flui livremente; a qualidade depende da altura, recuo da língua e arredondamento labial.",
        non_pulmonic: "Produzido sem depender do fluxo pulmonar expiratório (clique, implosiva ou ejetiva).",
        other: "Articulação dupla, epiglotal ou simultânea fora da tabela pulmonar principal.",
        diacritic: "Modifica fonação, ponto ou realização de um símbolo base.",
        suprasegmental: "Marca acento, duração e fronteiras prosódicas.",
        tone: "Indica o nível ou contorno de tom em sílabas e frases.",
    },
    ru: {
        vowel: "Воздух проходит свободно; тембр определяется подъёмом, рядом языка и огублённостью.",
        non_pulmonic: "Образуется без выдоха из лёгких (щёлкающий, имплозивный или эйективный).",
        other: "Двойная или эпиглоттальная артикуляция вне основной таблицы.",
        diacritic: "Уточняет фонацию, место или вторичную артикуляцию базового символа.",
        suprasegmental: "Определяет ударение, долготу и просодические границы.",
        tone: "Передаёт уровень или контур тона.",
    },
    uk: {
        vowel: "Повітря проходить вільно; тембр визначається підйомом, рядом язика та огубленістю.",
        non_pulmonic: "Утворюється без видиху з легенів (клацаючий, імплозивний або еєктивний).",
        other: "Подвійна або епіглотальна артикуляція поза основною таблицею.",
        diacritic: "Уточнює фонацію, місце або вторинну артикуляцію базового символу.",
        suprasegmental: "Позначає наголос, довготу та просодичні межі.",
        tone: "Передає рівень або контур тону.",
    },
};

/** Real-word cross-language examples indexed by IPA symbol character. */
const SYMBOL_EXAMPLES: Record<string, IPALangExample[]> = {
    p: [
        { lang: "ES", word: "pato", ipa: "[ˈpa.to]" },
        { lang: "EN", word: "spin", ipa: "[spɪn]" },
        { lang: "FR", word: "pomme", ipa: "[pɔm]" },
    ],
    b: [
        { lang: "ES", word: "boca", ipa: "[ˈbo.ka]" },
        { lang: "EN", word: "big", ipa: "[bɪɡ]" },
        { lang: "DE", word: "Ball", ipa: "[bal]" },
    ],
    t: [
        { lang: "ES", word: "toma", ipa: "[ˈto.ma]" },
        { lang: "EN", word: "stop", ipa: "[stɒp]" },
        { lang: "DE", word: "Tag", ipa: "[taːk]" },
    ],
    d: [
        { lang: "ES", word: "dado", ipa: "[ˈda.ðo]" },
        { lang: "EN", word: "day", ipa: "[deɪ]" },
        { lang: "PL", word: "dom", ipa: "[dɔm]" },
    ],
    k: [
        { lang: "ES", word: "casa", ipa: "[ˈka.sa]" },
        { lang: "EN", word: "sky", ipa: "[skaɪ]" },
        { lang: "RU", word: "кот", ipa: "[kot]" },
    ],
    ɡ: [
        { lang: "ES", word: "gato", ipa: "[ˈɡa.to]" },
        { lang: "EN", word: "go", ipa: "[ɡoʊ]" },
        { lang: "PT", word: "gato", ipa: "[ˈɡa.tu]" },
    ],
    ʔ: [
        { lang: "EN", word: "uh-oh", ipa: "[ˈʌʔ.oʊ]" },
        { lang: "DE", word: "Apfel", ipa: "[ˈʔapfəl]" },
    ],
    m: [
        { lang: "ES", word: "mano", ipa: "[ˈma.no]" },
        { lang: "EN", word: "map", ipa: "[mæp]" },
        { lang: "RU", word: "мама", ipa: "[ˈma.mə]" },
    ],
    n: [
        { lang: "ES", word: "nido", ipa: "[ˈni.ðo]" },
        { lang: "EN", word: "no", ipa: "[noʊ]" },
        { lang: "DE", word: "Name", ipa: "[ˈnaːmə]" },
    ],
    ɲ: [
        { lang: "ES", word: "niño", ipa: "[ˈni.ɲo]" },
        { lang: "PT", word: "banho", ipa: "[ˈbɐ.ɲu]" },
        { lang: "FR", word: "vigne", ipa: "[viɲ]" },
    ],
    ŋ: [
        { lang: "ES", word: "cinco", ipa: "[ˈθiŋ.ko]" },
        { lang: "EN", word: "sing", ipa: "[sɪŋ]" },
        { lang: "DE", word: "lang", ipa: "[laŋ]" },
    ],
    r: [
        { lang: "ES", word: "perro", ipa: "[ˈpe.ro]" },
        { lang: "PL", word: "rower", ipa: "[ˈrɔ.vɛr]" },
        { lang: "RU", word: "рыба", ipa: "[ˈrɨ.bə]" },
    ],
    ɾ: [
        { lang: "ES", word: "pero", ipa: "[ˈpe.ɾo]" },
        { lang: "PT", word: "caro", ipa: "[ˈka.ɾu]" },
    ],
    ʀ: [
        { lang: "DE", word: "rot (var.)", ipa: "[ʀoːt]" },
        { lang: "FR", word: "rouge (var.)", ipa: "[ʀuʒ]" },
    ],
    β: [
        { lang: "ES", word: "lobo", ipa: "[ˈlo.βo]" },
    ],
    f: [
        { lang: "ES", word: "faro", ipa: "[ˈfa.ɾo]" },
        { lang: "EN", word: "fine", ipa: "[faɪn]" },
        { lang: "DE", word: "Fisch", ipa: "[fɪʃ]" },
    ],
    v: [
        { lang: "EN", word: "vine", ipa: "[vaɪn]" },
        { lang: "PT", word: "vida", ipa: "[ˈvi.dɐ]" },
        { lang: "RU", word: "вода", ipa: "[vɐˈda]" },
    ],
    θ: [
        { lang: "ES", word: "zapato (ES)", ipa: "[θaˈpa.to]" },
        { lang: "EN", word: "think", ipa: "[θɪŋk]" },
    ],
    ð: [
        { lang: "ES", word: "dedo", ipa: "[ˈde.ðo]" },
        { lang: "EN", word: "this", ipa: "[ðɪs]" },
    ],
    s: [
        { lang: "ES", word: "sol", ipa: "[sol]" },
        { lang: "EN", word: "see", ipa: "[siː]" },
        { lang: "PT", word: "sol", ipa: "[sɔw]" },
    ],
    z: [
        { lang: "EN", word: "zoo", ipa: "[zuː]" },
        { lang: "PT", word: "casa", ipa: "[ˈka.zɐ]" },
        { lang: "DE", word: "Sonne", ipa: "[ˈzɔnə]" },
    ],
    ʃ: [
        { lang: "EN", word: "ship", ipa: "[ʃɪp]" },
        { lang: "DE", word: "Schule", ipa: "[ˈʃuːlə]" },
        { lang: "PT", word: "chave", ipa: "[ˈʃa.vi]" },
    ],
    ʒ: [
        { lang: "EN", word: "vision", ipa: "[ˈvɪʒ.ən]" },
        { lang: "FR", word: "jour", ipa: "[ʒuʁ]" },
        { lang: "PT", word: "jogo", ipa: "[ˈʒo.ɡu]" },
    ],
    ç: [
        { lang: "DE", word: "ich", ipa: "[ɪç]" },
    ],
    x: [
        { lang: "ES", word: "caja", ipa: "[ˈka.xa]" },
        { lang: "DE", word: "Bach", ipa: "[bax]" },
        { lang: "RU", word: "хлеб", ipa: "[xlʲep]" },
    ],
    ɣ: [
        { lang: "ES", word: "lago", ipa: "[ˈla.ɣo]" },
    ],
    χ: [
        { lang: "ES", word: "ojo (var.)", ipa: "[ˈo.χo]" },
        { lang: "DE", word: "Buch", ipa: "[buːχ]" },
    ],
    ʁ: [
        { lang: "FR", word: "Paris", ipa: "[paˈʁi]" },
        { lang: "DE", word: "rot", ipa: "[ʁoːt]" },
    ],
    h: [
        { lang: "EN", word: "hat", ipa: "[hæt]" },
        { lang: "DE", word: "Haus", ipa: "[haʊ̯s]" },
    ],
    ɦ: [
        { lang: "UK", word: "гора", ipa: "[ɦɔˈra]" },
    ],
    j: [
        { lang: "ES", word: "hielo", ipa: "[ˈje.lo]" },
        { lang: "EN", word: "yes", ipa: "[jɛs]" },
        { lang: "PL", word: "ja", ipa: "[ja]" },
    ],
    l: [
        { lang: "ES", word: "lago", ipa: "[ˈla.ɣo]" },
        { lang: "EN", word: "light", ipa: "[laɪt]" },
        { lang: "DE", word: "Licht", ipa: "[lɪçt]" },
    ],
    ʎ: [
        { lang: "ES", word: "llave (dist.)", ipa: "[ˈʎa.βe]" },
        { lang: "PT", word: "filho", ipa: "[ˈfi.ʎu]" },
    ],
    w: [
        { lang: "ES", word: "hueso", ipa: "[ˈwe.so]" },
        { lang: "EN", word: "water", ipa: "[ˈwɔː.tə]" },
        { lang: "PL", word: "łapa", ipa: "[ˈwa.pa]" },
    ],
    ɥ: [
        { lang: "FR", word: "nuit", ipa: "[nɥi]" },
    ],
    ɕ: [
        { lang: "PL", word: "siano", ipa: "[ˈɕa.nɔ]" },
    ],
    ʑ: [
        { lang: "PL", word: "ziemia", ipa: "[ˈʑɛ.mʲa]" },
    ],
    i: [
        { lang: "ES", word: "sí", ipa: "[si]" },
        { lang: "EN", word: "see", ipa: "[siː]" },
        { lang: "DE", word: "Biene", ipa: "[ˈbiːnə]" },
    ],
    y: [
        { lang: "DE", word: "über", ipa: "[ˈyːbɐ]" },
        { lang: "FR", word: "lune", ipa: "[lyn]" },
    ],
    ɨ: [
        { lang: "RU", word: "ты", ipa: "[tɨ]" },
        { lang: "PL", word: "syn", ipa: "[sɨn]" },
    ],
    u: [
        { lang: "ES", word: "tú", ipa: "[tu]" },
        { lang: "DE", word: "du", ipa: "[duː]" },
        { lang: "RU", word: "тут", ipa: "[tut]" },
    ],
    ɪ: [
        { lang: "EN", word: "sit", ipa: "[sɪt]" },
        { lang: "DE", word: "Mitte", ipa: "[ˈmɪtə]" },
    ],
    ʊ: [
        { lang: "EN", word: "book", ipa: "[bʊk]" },
        { lang: "DE", word: "Mutter", ipa: "[ˈmʊtɐ]" },
    ],
    e: [
        { lang: "ES", word: "mesa", ipa: "[ˈme.sa]" },
        { lang: "DE", word: "See", ipa: "[zeː]" },
        { lang: "PT", word: "sede", ipa: "[ˈse.dʒi]" },
    ],
    ø: [
        { lang: "DE", word: "schön", ipa: "[ʃøːn]" },
        { lang: "FR", word: "peu", ipa: "[pø]" },
    ],
    o: [
        { lang: "ES", word: "oso", ipa: "[ˈo.so]" },
        { lang: "DE", word: "Sohn", ipa: "[zoːn]" },
        { lang: "PT", word: "avô", ipa: "[ɐˈvo]" },
    ],
    ə: [
        { lang: "EN", word: "about", ipa: "[əˈbaʊt]" },
        { lang: "DE", word: "bitte", ipa: "[ˈbɪtə]" },
    ],
    ɛ: [
        { lang: "EN", word: "bed", ipa: "[bɛd]" },
        { lang: "DE", word: "Bett", ipa: "[bɛt]" },
        { lang: "PT", word: "pé", ipa: "[pɛ]" },
    ],
    œ: [
        { lang: "DE", word: "Götter", ipa: "[ˈɡœtɐ]" },
        { lang: "FR", word: "cœur", ipa: "[kœʁ]" },
    ],
    ɔ: [
        { lang: "EN", word: "thought", ipa: "[θɔːt]" },
        { lang: "DE", word: "Sonne", ipa: "[ˈzɔnə]" },
        { lang: "PT", word: "avó", ipa: "[ɐˈvɔ]" },
    ],
    æ: [
        { lang: "EN", word: "cat", ipa: "[kæt]" },
    ],
    a: [
        { lang: "ES", word: "casa", ipa: "[ˈka.sa]" },
        { lang: "DE", word: "Mann", ipa: "[man]" },
        { lang: "PL", word: "mama", ipa: "[ˈma.ma]" },
    ],
    ɑ: [
        { lang: "EN", word: "father", ipa: "[ˈfɑː.ðə]" },
        { lang: "FR", word: "pâte", ipa: "[pɑt]" },
    ],
};

export function getArticulatoryNote(item: IPAItem, lang: GameLanguage): string {
    if (item.category === "pulmonic") {
        return MANNER_ARTICULATION[lang][item.manner] || MANNER_ARTICULATION.es[item.manner] || "";
    }
    return CATEGORY_NOTES[lang][item.category] || CATEGORY_NOTES.es[item.category] || "";
}

export function getSymbolExamples(item: IPAItem): IPALangExample[] {
    if (
        item.category === "pulmonic" ||
        item.category === "non_pulmonic" ||
        item.category === "other" ||
        item.category === "vowel"
    ) {
        return SYMBOL_EXAMPLES[item.symbol] || [];
    }
    return [];
}
