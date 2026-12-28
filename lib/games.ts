import { GameLanguage } from "@/components/LanguageProvider";

export interface GameInfo {
    id: string;
    name: Record<GameLanguage, string>;
    description: Record<GameLanguage, string>;
    categoryKey: "categoryColor" | "categoryWord" | "categoryMemory" | "categoryLogic" | "categoryStrategy" | "categoryPuzzle" | "categoryGeografia";
    path: string;
    playable: boolean;
    icon: string; // Lucide icon string identifier
    accentColor: string; // Gradient color indicator or accent string
}

export const gamesList: GameInfo[] = [
    {
        id: "hexle",
        name: {
            es: "Hexle",
            de: "Hexle",
            pl: "Hexle",
            ru: "Hexle",
            pt: "Hexle",
            en: "Hexle",
            uk: "Hexle",
        },
        description: {
            es: "Adivina el código hexadecimal de los colores usando pistas visuales y de proximidad.",
            de: "Errate den Hex-Code von Farben mithilfe visueller Hinweise und Präzisionspfeilen.",
            pl: "Odgadnij kod szesnastkowy kolorów za pomocą wskazówek wizualnych i strzałek.",
            ru: "Угадай шестнадцатеричный код цветов, используя визуальные подсказки направления.",
            pt: "Adivinha o código hexadecimal das cores usando pistas visuais e setas de proximidade.",
            en: "Guess the hexadecimal color code using visual previews and proximity arrows.",
            uk: "Вгадай шістнадцятковий код кольорів, використовуючи візуальні підказки напрямку.",
        },
        categoryKey: "categoryColor",
        path: "/hexle",
        playable: true,
        icon: "Palette",
        accentColor: "from-pink-400 to-rose-500",
    }, {
        id: "banderadle",
        name: {
            es: "Banderadle",
            de: "Banderadle",
            pl: "Banderadle",
            ru: "Banderadle",
            pt: "Banderadle",
            en: "Banderadle",
            uk: "Banderadle",
        },
        description: {
            es: "Adivina el país secreto a partir de pistas de sus atributos y el mosaico de su bandera.",
            de: "Errate das geheime Land anhand von Hinweisen zu seinen Merkmalen und dem Mosaik seiner Flagge.",
            pl: "Odgadnij tajemniczy kraj na podstawie wskazówek dotyczących jego cech i mozaiki jego flagi.",
            ru: "Угадайте загадочную страну по подсказкам о её характеристиках и мозаике её флага.",
            pt: "Adivinhe o país secreto a partir de pistas sobre seus atributos e do mosaico de sua bandeira.",
            en: "Guess the secret country from clues about its attributes and a mosaic of its flag.",
            uk: "Вгадай таємну країну за підказками про її атрибути та мозаїку її прапора.",
        },
        categoryKey: "categoryGeografia",
        path: "/banderadle",
        playable: true,
        icon: "Globe",
        accentColor: "from-emerald-400 to-cyan-500",
    }, {
        id: "sudoku",
        name: {
            es: "Sudoku",
            de: "Sudoku",
            pl: "Sudoku",
            ru: "Судоку",
            pt: "Sudoku",
            en: "Sudoku",
            uk: "Судоку",
        },
        description: {
            es: "Clásico juego de lógica donde debes completar la cuadrícula con números del 1 al 9, asegurando que cada número aparezca solo una vez en cada fila, columna y subcuadrícula.",
            de: "Klassisches Logikspiel, bei dem du das Gitter mit Zahlen von 1 bis 9 füllen musst, wobei jede Zahl nur einmal in jeder Zeile, Spalte und jedem Unterquadrat vorkommen darf.",
            pl: "Klasyczna gra logiczna, w której musisz wypełnić siatkę cyframi od 1 do 9, dbając o to, aby każda cyfra pojawiła się tylko raz w każdym wierszu, kolumnie i podkwadracie.",
            ru: "Классическая логическая игра, в которой вы должны заполнить сетку числами от 1 до 9, следя за тем, чтобы каждая цифра появлялась только один раз в каждой строке, столбце и подквадрате.",
            pt: "Clássico jogo de lógica onde você deve completar a grade com números de 1 a 9, garantindo que cada número apareça apenas uma vez em cada linha, coluna e subgrade.",
            en: "Classic logic puzzle where you fill the grid with digits 1 to 9 so each number appears only once in every row, column, and 3x3 box.",
            uk: "Класична логічна гра, в якій ви повинні заповнити сітку числами від 1 до 9, стежачи за тим, щоб кожна цифра з'являлася тільки один раз в кожному рядку, стовпці і підквадраті.",
        },
        categoryKey: "categoryLogic",
        path: "/sudoku",
        playable: true,
        icon: "Grid",
        accentColor: "from-indigo-400 to-purple-500", // Giving Sudoku a distinct premium indigo/purple accent gradient
    }, {
        id: "cazafonos",
        name: {
            es: "Prácticas AFI",
            de: "IPA-Praxis",
            pl: "Praktyka IPA",
            ru: "Практика МФА",
            pt: "Práticas AFI",
            en: "IPA Practice",
            uk: "Практика МФА",
        },
        description: {
            es: "Domina el Alfabeto Fonético Internacional completo (2020): consonantes, vocales, diacríticos, suprasegmentales y tonos en 5 modos.",
            de: "Meistere das vollständige Internationale Phonetische Alphabet (2020): Konsonanten, Vokale, Diakritika, Suprasegmentalia und Töne.",
            pl: "Opanuj cały Międzynarodowy Alfabet Fonetyczny (2020): spółgłoski, samogłoski, diakrytyki, znaki suprasegmentalne i tony.",
            ru: "Освойте полный МФА (2020): согласные, гласные, диакритики, супрасегменталы и тоны в 5 режимах.",
            pt: "Domina o Alfabeto Fonético Internacional completo (2020): consoantes, vogais, diacríticos, suprassegmentais e tons.",
            en: "Master the complete 2020 International Phonetic Alphabet: consonants, vowels, diacritics, suprasegmentals, and tones across 5 modes.",
            uk: "Опануйте повний МФА (2020): приголосні, голосні, діакритики, супрасегментали та тони у 5 режимах.",
        },
        categoryKey: "categoryWord",
        path: "/cazafonos",
        playable: true,
        icon: "Type",
        accentColor: "from-violet-400 to-fuchsia-500",
    }, {
        id: "ruso",
        name: {
            es: "Alfabeto Ruso",
            de: "Russisches Alphabet",
            pl: "Rosyjski Alfabet",
            ru: "Русский Алфавит",
            pt: "Alfabeto Russo",
            en: "Russian Alphabet",
            uk: "Російський Алфавіт",
        },
        description: {
            es: "Aprende y memoriza el alfabeto cirílico ruso con un sistema adaptativo de pesos y varios modos de juego.",
            de: "Lerne und merke dir das russische kyrillische Alphabet mit einem adaptiven Gewichtungssystem und verschiedenen Spielmodi.",
            pl: "Ucz się i zapamiętuj rosyjski alfabet cyrylicki dzięki adaptacyjnemu systemowi wag i różnym trybom gry.",
            ru: "Изучайте и запоминайте русский кириллический алфавит с адаптивной системой весов и различными режимами игры.",
            pt: "Aprenda e memorize o alfabeto cirílico russo com um sistema adaptativo de pesos e vários modos de jogo.",
            en: "Learn and memorize the Russian Cyrillic alphabet with an adaptive weighting system and multiple game modes.",
            uk: "Вивчайте та запам'ятовуйте російську кирилицю з адаптивною системою ваг та різними режимами гри.",
        },
        categoryKey: "categoryWord",
        path: "/ruso",
        playable: true,
        icon: "Type",
        accentColor: "from-blue-400 via-sky-400 to-red-500",
    }, {
        id: "arabe",
        name: {
            es: "Alfabeto Árabe",
            de: "Arabisches Alphabet",
            pl: "Arabski Alfabet",
            ru: "Арабский Алфавит",
            pt: "Alfabeto Árabe",
            en: "Arabic Alphabet",
            uk: "Арабський Алфавіт",
        },
        description: {
            es: "Aprende y memoriza el alfabeto árabe y sus 4 formas contextuales con un sistema adaptativo de pesos.",
            de: "Lerne und merke dir das arabische Alphabet und seine 4 kontextuellen Formen mit einem adaptiven Gewichtungssystem.",
            pl: "Ucz się i zapamiętuj arabski alfabet i jego 4 formy kontekstowe dzięki adaptacyjnemu systemowi wag.",
            ru: "Изучайте и запоминайте арабский алфавит и его 4 контекстные формы с адаптивной системой весов.",
            pt: "Aprenda e memorize o alfabeto árabe e as suas 4 formas contextuais com um sistema adaptativo de pesos.",
            en: "Learn and memorize the Arabic alphabet and its 4 contextual forms with an adaptive weighting system.",
            uk: "Вивчайте та запам'ятовуйте арабський алфавіт та його 4 контекстні форми з адаптивною системою ваг.",
        },
        categoryKey: "categoryWord",
        path: "/arabe",
        playable: true,
        icon: "Type",
        accentColor: "from-emerald-400 via-teal-400 to-amber-500",
    }, {
        id: "lava",
        name: {
            es: "Lámpara de Lava",
            de: "Lavalampe",
            pl: "Lampa Lawa",
            ru: "Лавовая Лампа",
            pt: "Lâmpada de Lava",
            en: "Lava Lamp",
            uk: "Лавова Лампа",
        },
        description: {
            es: "Una animación relajante e infinita de una lámpara de lava con física de fluidos interactiva.",
            de: "Eine entspannende und unendliche Animation einer Lavalampe mit interaktiver Fluidphysik.",
            pl: "Relaksująca i nieskończona animacja lampy lawowej z interaktywną fizyką płynów.",
            ru: "Расслабляющая и бесконечная анимация лавовой лампы с интерактивной физикой жидкости.",
            pt: "Uma animação relaxante e infinita de uma lâmpada de lava com física de fluidos interativa.",
            en: "A relaxing, endless lava lamp animation with interactive fluid physics.",
            uk: "Розслаблююча та нескінченна анімація лавової лампи з інтерактивною фізикою рідини.",
        },
        categoryKey: "categoryColor",
        path: "/lava",
        playable: true,
        icon: "Sparkles",
        accentColor: "from-orange-400 to-red-500",
    },
];

