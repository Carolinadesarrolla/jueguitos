export type VowelRuleGroup = "vowel" | "nasalization" | "relaxation";

export interface USALVowelAllophone {
    phone: string;
    label: string;
    context: string;
    examples: string[];
    afiNote?: string;
}

export interface USALVowelPhonemeRule {
    phoneme: string;
    graphemes: string;
    allophones: USALVowelAllophone[];
    methodNote?: string;
}

export interface USALVowelCombination {
    syllabicity: "bisilabica" | "monosilabica";
    plane: "lengua" | "habla";
    name: string;
    definition: string;
    examples: string[];
    note?: string;
}

export interface USALConsonantRow {
    id: string;
    series: "nasal" | "oclusiva" | "fricativa" | "aproximante" | "africada" | "vibrante" | "lateral";
    place: string;
    voicing: "Sorda" | "Sonora" | "Simple" | "Múltiple";
    phone: string;
    examples: string;
    context?: string;
    afiDiff?: string;
}

export interface USALGraphemeRule {
    id: string;
    grapheme: string;
    context: string;
    phone: string;
    description: string;
    examples: string[];
    afiDiff?: string;
}

export interface USALVsIPADiff {
    id: string;
    category: "Acento y pausas" | "Consonantes" | "Diacríticos" | "Vocales" | "Fonosintaxis" | "Tipografía";
    usalSymbol: string;
    usalMeaning: string;
    ipaSymbol: string;
    ipaMeaning: string;
    impact: string;
    example?: string;
}

export interface USALTranscriptionCriterion {
    id: string;
    title: string;
    summary: string;
    detail: string;
}

export interface USALComplementaryRule {
    number: number;
    title: string;
    summary: string;
    examples: string[];
    detail?: string;
}

export interface USALAtonalCategory {
    number: number;
    category: string;
    items: string;
    exception?: string;
}

export interface USALGuideStep {
    step: number;
    title: string;
    summary: string;
    ruleRef: string;
    before: string;
    after: string;
    checklist: string[];
}

export interface USALKeyboardGroup {
    id: "vowels" | "consonants" | "diacritics" | "prosody";
    label: string;
    hint: string;
    keys: { token: string; label: string; isMark?: boolean }[];
}

export const USAL_VOWEL_RULES: USALVowelPhonemeRule[] = [
    {
        phoneme: "/a/",
        graphemes: "a",
        allophones: [
            {
                phone: "[a̠]",
                label: "A velar (retraída)",
                context: "Ante vocal o semivocal velar (/u/, /o/, [u̯]).",
                examples: ["causé", "baúl", "ahogo", "Bilbao"],
                afiNote: "Emplea [a] con signo de retracción inferior [a̠] para indicar timbre velar; en el AFI estándar suele usarse [ɑ] o [a̠].",
            },
            {
                phone: "[a̟]",
                label: "A palatal (adelantada)",
                context: "Ante vocal o semivocal palatal (/i/, /e/, [i̯]).",
                examples: ["aire", "aéreo"],
                afiNote: "Usa el diacrítico [◌̟] (adelantada, U+031F) bajo [a].",
            },
            {
                phone: "[a]",
                label: "A central",
                context: "En el resto de los casos.",
                examples: ["mano", "casa"],
            },
        ],
    },
    {
        phoneme: "/e/",
        graphemes: "e",
        allophones: [
            {
                phone: "[ɛ]",
                label: "E abierta",
                context: "Si sigue [r] (vibrante múltiple de rosa o perro) o [x] (de gente o juez). También entre palabras por fonosintaxis.",
                examples: ["cerro", "hierro", "teja", "dejo", "te juro [tɛ xúɾo]"],
                afiNote: "Coincide con el símbolo [ɛ] del AFI; la USAL restringe su uso estrictamente a estos dos contextos coincidentes.",
            },
            {
                phone: "[e]",
                label: "E media",
                context: "En el resto de los casos.",
                examples: ["peso", "sello"],
            },
        ],
    },
    {
        phoneme: "/i/",
        graphemes: "i, y",
        allophones: [
            {
                phone: "[i̞]",
                label: "I palatal / abierta",
                context: "Si va precedida o seguida de [r] (vibrante múltiple).",
                examples: ["rico", "mirra", "irritado", "cortezas y ramas"],
                afiNote: "En el AFI existe la letra dedicada [ɪ]; la USAL mantiene [i] con marca inferior de apertura/descenso [i̞].",
            },
            {
                phone: "[j]",
                label: "I semiconsonántica",
                context: "Principio de diptongo o triptongo.",
                examples: ["cielo", "miau", "y entonces"],
                afiNote: "En la tabla del AFI [j] es consonante aproximante palatal; la USAL la usa también como alófono vocálico semiconsonántico.",
            },
            {
                phone: "[i̯]",
                label: "I semivocal",
                context: "Final de diptongo o triptongo.",
                examples: ["caigo", "averiguáis", "Pedro y Juan"],
                afiNote: "Con arco invertido inferior [◌̯] (asilábica, U+032F).",
            },
            {
                phone: "[i]",
                label: "I cerrada",
                context: "En el resto de los casos.",
                examples: ["mina", "silla"],
            },
        ],
    },
    {
        phoneme: "/o/",
        graphemes: "o",
        allophones: [
            {
                phone: "[o]",
                label: "O única (sin variantes asignadas)",
                context: "Se transcribe siempre como [o].",
                examples: ["lobo", "corro", "roedor"],
                afiNote: "No se transcribe [ɔ].",
            },
        ],
        methodNote:
            "Tomás Navarro Tomás (criterio articulatorio) vincula la abertura de /o/ a sílaba trabada/libre; Álvarez González (1981, acústico) la vincula a tonicidad. Como no coinciden en ningún contexto concreto para [ɔ], la USAL no le asigna variantes.",
    },
    {
        phoneme: "/u/",
        graphemes: "u",
        allophones: [
            {
                phone: "[w]",
                label: "U semiconsonántica",
                context: "Principio de diptongo o triptongo.",
                examples: ["muela", "averigüéis"],
                afiNote: "En el AFI [w] es aproximante labiovelar (Otros símbolos); aquí funciona como alófono semiconsonántico de /u/.",
            },
            {
                phone: "[u̯]",
                label: "U semivocal",
                context: "Final de diptongo o triptongo.",
                examples: ["pausa", "miau"],
                afiNote: "Con arco invertido inferior [◌̯] (asilábica, U+032F).",
            },
            {
                phone: "[u]",
                label: "U cerrada",
                context: "En el resto de los casos.",
                examples: ["cubre", "uva"],
            },
        ],
    },
];

export const USAL_NASALIZATION_RULE = {
    symbols: ["[ã]", "[ẽ]", "[ĩ]", "[õ]", "[ũ]"],
    contexts: [
        {
            title: "Vocal entre consonantes nasales (m, n, ñ)",
            formula: "nasal + vocal nasalizada + nasal",
            examples: ["mano", "nena", "mina", "moño", "nunca"],
        },
        {
            title: "Vocal tras pausa seguida de nasal final de sílaba",
            formula: "# + vocal nasalizada + nasal implosiva + consonante",
            examples: ["antes", "enfermos", "infierno", "onda", "umbral"],
        },
    ],
    counterExamples: [
        {
            words: ["anillo", "enero", "enemigo"],
            reason: "La consonante nasal no es final de sílaba (silabea con la vocal siguiente: a-ni-llo, e-ne-ro).",
        },
        {
            words: ["miento", "neumático"],
            reason: "En diptongos y triptongos, la falta de contacto directo con las dos nasales impide la nasalización.",
        },
    ],
};

export const USAL_RELAXED_VOWELS_NOTE = {
    omittedSymbols: ["[ᵃ]", "[ᵉ]", "[ⁱ]", "[ᵒ]", "[ᵘ]"],
    text: "Las vocales átonas son más laxas y relajadas (especialmente al final ante pausa en palabras llanas o entre la tónica y la última en esdrújulas). Sin embargo, como la diferencia en español no es tan acusada como en otras lenguas, en las transcripciones de la USAL se prescinde de estos signos.",
};

export const USAL_VOWEL_COMBINATIONS: USALVowelCombination[] = [
    {
        syllabicity: "bisilabica",
        plane: "lengua",
        name: "Hiato",
        definition: "Dos vocales en sílabas distintas: vocal cerrada tónica (í/ú) + abierta, o dos vocales abiertas.",
        examples: ["púa", "baúl", "roedor", "contraataque"],
    },
    {
        syllabicity: "bisilabica",
        plane: "habla",
        name: "Diéresis",
        definition: "Pronunciar como hiato (dos sílabas) una combinación que en la lengua es diptongo.",
        examples: ["acentuar", "diurno", "cruel"],
    },
    {
        syllabicity: "monosilabica",
        plane: "lengua",
        name: "Diptongo",
        definition: "Combinación de dos vocales dentro de una misma sílaba.",
        examples: ["ruido", "huerta", "caigo"],
    },
    {
        syllabicity: "monosilabica",
        plane: "lengua",
        name: "Triptongo",
        definition: "Combinación de tres vocales que forman una única sílaba: semiconsonante (i, u) + vocal abierta núcleo (a, e, o) + semivocal (i, u).",
        examples: ["averigüéis", "buey", "rociáis"],
    },
    {
        syllabicity: "monosilabica",
        plane: "habla",
        name: "Sinalefa",
        definition: "Unión en una sola sílaba de vocal final de palabra y vocal inicial de la siguiente dentro del grupo fónico.",
        examples: ["tu entorno", "vi a", "la hermana"],
    },
    {
        syllabicity: "monosilabica",
        plane: "habla",
        name: "Sinéresis",
        definition: "Pronunciar en una sola sílaba (como diptongo) una combinación que en la lengua es hiato.",
        examples: ["almohada", "teatro", "ahí"],
    },
];

export const USAL_CONSONANT_SERIES: USALConsonantRow[] = [
    // 1. Nasales (oclusivas y sonoras)
    { id: "c_m", series: "nasal", place: "Bilabial", voicing: "Sonora", phone: "[m]", examples: "Roma, mono, un balón, con pecas, en Madrid", context: "Intervocálico, inicial, nasal + consonante bilabial (p, b, m, v)." },
    { id: "c_mf", series: "nasal", place: "Labiodental", voicing: "Sonora", phone: "[ɱ]", examples: "infame, con facilidad, álbum favorito", context: "Nasal + consonante labiodental (f)." },
    { id: "c_ni", series: "nasal", place: "Interdental", voicing: "Sonora", phone: "[ṇ]", examples: "trenza, currículum cerrado", context: "Nasal + consonante interdental (ce, ci, z).", afiDiff: "Usa punto suscrito (◌̣) para interdental; el AFI no reconoce este lugar ni usa ◌̣ para ello." },
    { id: "c_nd", series: "nasal", place: "Dental", voicing: "Sonora", phone: "[n̪]", examples: "entender, ultimátum definitivo", context: "Nasal + consonante dental (t, d)." },
    { id: "c_n", series: "nasal", place: "Alveolar", voicing: "Sonora", phone: "[n]", examples: "cana, nada, un lado, insaciable", context: "Intervocálico, inicial, nasal + consonante alveolar o final absoluta." },
    { id: "c_np", series: "nasal", place: "Prepalatal", voicing: "Sonora", phone: "[nʲ]", examples: "concha, cónyuge, un ñandú, álbum llamativo", context: "Nasal + prepalatal / palatal (ch, ll, y, ñ).", afiDiff: "En AFI [ʲ] significa palatalización secundaria, no un lugar prepalatal propio." },
    { id: "c_ny", series: "nasal", place: "Palatal", voicing: "Sonora", phone: "[ɲ]", examples: "ñ en cualquier contexto", context: "Grafía ñ." },
    { id: "c_ng", series: "nasal", place: "Velar", voicing: "Sonora", phone: "[ŋ]", examples: "angora, un jinete, conga, cónclave, álbum caro", context: "Nasal + consonante velar (k, c/qu, g/gu, ge/gi/j)." },

    // 2. Oclusivas (orales)
    { id: "c_p", series: "oclusiva", place: "Bilabial", voicing: "Sorda", phone: "[p]", examples: "capa, potaje, plato, compra", context: "Grafía p." },
    { id: "c_b", series: "oclusiva", place: "Bilabial", voicing: "Sonora", phone: "[b]", examples: "#Bueno, #Ven, un bombón buenísimo, con vino", context: "Inicial absoluta tras pausa o precedida de nasal." },
    { id: "c_ti", series: "oclusiva", place: "Interdental", voicing: "Sorda", phone: "[ṭ]", examples: "azteca, luz tibia", context: "z + t (t precedida por interdental).", afiDiff: "El lugar interdental y el punto suscrito [◌̣] son propios de la tradición USAL/RFE, no del AFI oficial." },
    { id: "c_t", series: "oclusiva", place: "Dental", voicing: "Sorda", phone: "[t]", examples: "coto, pato, total, tú, trato", context: "Grafía t (salvo z+t o t+l/m/n).", afiDiff: "En AFI [t] es alveolar; la dental estricta es [t̪]. La USAL omite el puente dental en [t] y [d]." },
    { id: "c_d", series: "oclusiva", place: "Dental", voicing: "Sonora", phone: "[d]", examples: "#Don, #Dámelo, caldo, condenar", context: "Inicial absoluta tras pausa, precedida de n o de l.", afiDiff: "En AFI [d] es alveolar; la dental estricta es [d̪]." },
    { id: "c_k", series: "oclusiva", place: "Velar", voicing: "Sorda", phone: "[k]", examples: "caja, alcoba, incubar, quiero, queso", context: "ca, co, cu, que, qui, k, cr/cl + vocal." },
    { id: "c_g", series: "oclusiva", place: "Velar", voicing: "Sonora", phone: "[ɡ]", examples: "#Ganamos, ungüento, congoja", context: "Inicial absoluta tras pausa o precedida de n.", afiDiff: "En la notación hispánica suele aparecer «g» de dos pisos; el AFI prescribe [ɡ] de un solo piso (U+0261)." },

    // 3. Fricativas
    { id: "c_f", series: "fricativa", place: "Labiodental", voicing: "Sorda", phone: "[f]", examples: "f en cualquier contexto", context: "Grafía f." },
    { id: "c_th", series: "fricativa", place: "Interdental", voicing: "Sorda", phone: "[θ]", examples: "za, ce, ci, zo, zu", context: "Grafías ce, ci, z.", afiDiff: "En el AFI [θ] figura en la columna Dental." },
    { id: "c_thv", series: "fricativa", place: "Interdental", voicing: "Sonora", phone: "[θ̬]", examples: "juzgar, diezmo, paz vivida", context: "z + consonante sonora.", afiDiff: "El AFI usa la letra dedicada [ð] para la fricativa dental sonora; la USAL reserva [ð] para la aproximante de d y usa [θ̬] (sonorizada)." },
    { id: "c_sd", series: "fricativa", place: "Dental", voicing: "Sorda", phone: "[s̪]", examples: "astuto, los típicos, escena, los zapatos, texto, excelente", context: "s + ce, ci, z, t." },
    { id: "c_zd", series: "fricativa", place: "Dental", voicing: "Sonora", phone: "[z̪]", examples: "desdén, los domingos", context: "s + d." },
    { id: "c_s", series: "fricativa", place: "Alveolar", voicing: "Sorda", phone: "[s]", examples: "sello, asar, pesca, despacio", context: "Grafía s y x + consonante." },
    { id: "c_z", series: "fricativa", place: "Alveolar", voicing: "Sonora", phone: "[z]", examples: "los niños buenos, isla, mismo, rasgo", context: "s + consonante sonora." },
    { id: "c_x", series: "fricativa", place: "Velar", voicing: "Sorda", phone: "[x]", examples: "j, ge, gi", context: "Grafías j, ge, gi (y [ˣ] relajada en -j final absoluta)." },

    // 4. Aproximantes
    { id: "c_b0", series: "aproximante", place: "Bilabial", voicing: "Sorda", phone: "[β̥]", examples: "abstracto, absoluto, objeto", context: "b + consonante sorda (también [ᵝ̥] en abs/obs/subs o pérdida en habla corriente).", afiDiff: "En AFI [β] es fricativa; aquí se considera aproximante sin el diacrítico [◌̞]." },
    { id: "c_beta", series: "aproximante", place: "Bilabial", voicing: "Sonora", phone: "[β]", examples: "cava, el bien, abuelo, abrazo, opción, séptimo, reptil", context: "b/v en el resto de contextos (y realizaciones cultas de -pt-, -ps-, -pc-).", afiDiff: "En el AFI oficial [β] es fricativa; la aproximante se escribe [β̞]." },
    { id: "c_d0", series: "aproximante", place: "Dentointerdental", voicing: "Sorda", phone: "[ð̥]", examples: "adjunto, adquirir, usted, virtud", context: "d + consonante sorda y -d final absoluta corriente (o [ᶞ] / [ᶞ̥] según registro).", afiDiff: "Para indicar relajación, la convención USAL emplea además los superíndices [ᶞ] y [ᶞ̥]." },
    { id: "c_eth", series: "aproximante", place: "Dentointerdental", voicing: "Sonora", phone: "[ð]", examples: "cada día, terminado, madre, atlas, atmósfera", context: "d fuera de # / n / l, y t + l, m, n.", afiDiff: "En el AFI oficial [ð] es fricativa dental; la aproximante se escribe [ð̞]." },
    { id: "c_r_app", series: "aproximante", place: "Alveolar", voicing: "Sonora", phone: "[ɹ]", examples: "israelita, dos reales", context: "s + r asibilada (también se transcribe [ɹr] o simplemente [r])." },
    { id: "c_j_app", series: "aproximante", place: "Palatal", voicing: "Sonora", phone: "[j]", examples: "la yegua, hoyo, la hierba, de hierro", context: "y / hi + vocal fuera de # / n / l (aproximante palatal sonora)." },
    { id: "c_gamma", series: "aproximante", place: "Velar", voicing: "Sonora", phone: "[ɣ]", examples: "arruga, higuera, agradable, siglo, dos gatos, algo", context: "g fuera de # / n, ct/cn/cd/cc, hu+vocal [ɣw], x+vocal [ɣs].", afiDiff: "En el AFI oficial [ɣ] es fricativa velar; la aproximante se escribe [ɣ̞]." },

    // 5. Africadas
    { id: "c_ch", series: "africada", place: "Prepalatal", voicing: "Sorda", phone: "[t͡ʃ]", examples: "ch en todos los contextos", context: "Grafía ch.", afiDiff: "La tabla pulmonar principal del AFI 2020 no incluye fila de africadas ni la etiqueta «prepalatal»." },
    { id: "c_dj", series: "africada", place: "Prepalatal", voicing: "Sonora", phone: "[d͡ʒ]", examples: "inyectar, un yugo, con hierro, #Yo, el yate", context: "y / hi + vocal tras #, nasal o l.", afiDiff: "No aparece como celda en la tabla principal del AFI; se compone con ligadura [d͡ʒ]." },

    // 6. Vibrantes (alveolares y sonoras)
    { id: "c_tap", series: "vibrante", place: "Alveolar", voicing: "Simple", phone: "[ɾ]", examples: "cero, broma, calor, informar, siempre", context: "r no inicial ni precedida de n, l, s." },
    { id: "c_trill", series: "vibrante", place: "Alveolar", voicing: "Múltiple", phone: "[r]", examples: "perro, roto, alrededor, Israel, honrado", context: "rr, r inicial de palabra, o r tras n, l, s." },

    // 7. Laterales (sonoras)
    { id: "c_li", series: "lateral", place: "Interdental", voicing: "Sonora", phone: "[ḷ]", examples: "calzado, el cine", context: "l + z, ce, ci.", afiDiff: "Punto suscrito [◌̣] para interdental (no oficial en AFI)." },
    { id: "c_ld", series: "lateral", place: "Dental", voicing: "Sonora", phone: "[l̪]", examples: "toldo, el tema", context: "l + t, d." },
    { id: "c_l", series: "lateral", place: "Alveolar", voicing: "Sonora", phone: "[l]", examples: "libro, cala, soplo, blando", context: "Grafía l en el resto de casos." },
    { id: "c_lp", series: "lateral", place: "Prepalatal", voicing: "Sonora", phone: "[lʲ]", examples: "el llavero, colchón, sal yodada", context: "l + ch, y, ll, ñ.", afiDiff: "En AFI [ʲ] representa palatalización secundaria." },
    { id: "c_ly", series: "lateral", place: "Palatal", voicing: "Sonora", phone: "[ʎ]", examples: "calle, llamar", context: "Grafía ll." },
];

export const USAL_GRAPHEME_RULES: USALGraphemeRule[] = [
    { id: "g_bv_1", grapheme: "b, v", context: "Inicial absoluta tras pausa o tras nasal", phone: "[b]", description: "Bilabial oclusivo sonoro.", examples: ["bien", "bueno", "vete", "hombre", "envidia", "un buen vino"] },
    { id: "g_bv_2", grapheme: "b, v", context: "En los demás casos", phone: "[β]", description: "Bilabial aproximante sonoro.", examples: ["lobo", "arriba", "uva", "alba", "árbol"], afiDiff: "AFI: [β̞]" },
    { id: "g_bsorda", grapheme: "b + sorda", context: "Seguida de consonante sorda", phone: "[β̥]", description: "Bilabial aproximante ensordecida.", examples: ["obsesión", "abjurar", "subsistencia", "objeto"] },
    { id: "g_abs", grapheme: "abs, obs, subs + cons.", context: "En habla corriente", phone: "[ᵝ̥] / ∅", description: "Bilabial aproximante ensordecida y relajada, o desaparece.", examples: ["abstracto", "abstinencia", "obsceno", "obstinado", "substraer", "substancia"], afiDiff: "Superíndice propio USAL/RFE" },
    { id: "g_z", grapheme: "ce, ci, z", context: "General", phone: "[θ]", description: "Interdental fricativo sordo.", examples: ["cinco", "cenar", "pereza", "azteca"] },
    { id: "g_zson", grapheme: "z + sonora", context: "Seguida de consonante sonora", phone: "[θ̬]", description: "Interdental fricativo sonoro.", examples: ["juzgar", "hallazgo", "diezmo", "tizne", "cruz bendita"], afiDiff: "AFI: [ð]" },
    { id: "g_c", grapheme: "ca, co, cu, que, qui, k, cr/cl", context: "General", phone: "[k]", description: "Velar oclusivo sordo.", examples: ["caza", "loco", "cubrir", "cruz", "crispado", "queso", "quince", "kilo", "cloquear"] },
    { id: "g_ct", grapheme: "ct, cn, cd, cc", context: "Pronunciación corriente", phone: "[ɣt] [ɣn] [ɣd] [ɣθ]", description: "La c implosiva se realiza [ɣ]. En habla vulgar, cc pasa a [θ].", examples: ["doctrina", "perfecto", "actor", "técnica", "anécdota", "acción", "dirección"] },
    { id: "g_ch", grapheme: "ch", context: "Todos los contextos", phone: "[t͡ʃ]", description: "(Pre)palatal africado sordo.", examples: ["ancho", "muchacho", "concha"] },
    { id: "g_d1", grapheme: "d", context: "Inicial absoluta tras pausa o tras n / l", phone: "[d]", description: "Dental oclusivo sonoro.", examples: ["dámelo", "domingo", "mundo", "conde", "toldo", "caldo"], afiDiff: "AFI dental: [d̪]" },
    { id: "g_d2", grapheme: "d", context: "En los demás casos", phone: "[ð]", description: "Dentointerdental aproximante sonora.", examples: ["escudo", "madre", "madera", "pierdo", "desde"], afiDiff: "AFI: [ð̞]" },
    { id: "g_ado", grapheme: "-ado", context: "Participios / terminación", phone: "[-áᶞo]", description: "Con [ð] relajada. En habla vulgar se pierde la [ð].", examples: ["terminado", "cantado"] },
    { id: "g_dfin", grapheme: "-d final absoluta", context: "Esmerada / culta / corriente", phone: "[ð] / [ᶞ] / [ᶞ̥]", description: "a) [ð] esmerada; b) [ᶞ] relajada culta; c) [ᶞ̥] ensordecida y relajada corriente.", examples: ["Madrid", "usted", "libertad", "virtud"] },
    { id: "g_dsorda", grapheme: "d + sorda", context: "Seguida de consonante sorda", phone: "[ð̥]", description: "Dentointerdental aproximante ensordecida.", examples: ["adjetivo", "adquirir"] },
    { id: "g_f", grapheme: "f", context: "General", phone: "[f]", description: "Labiodental fricativo sordo.", examples: ["fácil", "ofrecer"] },
    { id: "g_j", grapheme: "ge, gi, j", context: "General", phone: "[x]", description: "Velar fricativo sordo.", examples: ["rojo", "aguja", "gema", "fingir"] },
    { id: "g_jfin", grapheme: "j final absoluta", context: "General", phone: "[ˣ]", description: "Suele realizarse relajada [ˣ].", examples: ["boj", "reloj"] },
    { id: "g_g1", grapheme: "ga, go, gu, gue, gui, gr/gl", context: "Inicial absoluta tras pausa o tras n", phone: "[ɡ]", description: "Velar oclusivo sonoro.", examples: ["Guillermo", "gritar", "greguería", "vengar", "tengo", "sangre", "un gato"] },
    { id: "g_g2", grapheme: "ga, go, gu, gue, gui, gr/gl", context: "En los demás casos", phone: "[ɣ]", description: "Velar aproximante sonoro.", examples: ["higuera", "algo", "agradable", "resignación", "signo"], afiDiff: "AFI: [ɣ̞]" },
    { id: "g_hu", grapheme: "hu + vocal", context: "Inicio de sílaba/palabra", phone: "[ɣw]", description: "Suele pronunciarse [ɣw] + vocal.", examples: ["hueso", "hueco", "huele"] },
    { id: "g_l", grapheme: "l", context: "Contexto no asimilatorio", phone: "[l]", description: "Alveolar lateral sonoro.", examples: ["cola", "isla", "doble", "clavel", "lado"] },
    { id: "g_lz", grapheme: "l + z, ce, ci", context: "Ante interdental", phone: "[ḷ]", description: "Interdental lateral sonoro.", examples: ["alzar", "dulce", "el cielo"], afiDiff: "Punto suscrito USAL" },
    { id: "g_lt", grapheme: "l + t, d", context: "Ante dental", phone: "[l̪]", description: "Dental lateral sonoro.", examples: ["alto", "caldo", "sueldo", "el tubo"] },
    { id: "g_lch", grapheme: "l + ch, y, ll, ñ", context: "Ante (pre)palatal", phone: "[lʲ]", description: "Palatoalveolar lateral sonoro.", examples: ["colcha", "el yerno", "el llavero", "el ñandú"] },
    { id: "g_ll", grapheme: "ll", context: "General", phone: "[ʎ]", description: "Palatal lateral sonoro.", examples: ["calle", "pollo", "llover"] },
    { id: "g_m", grapheme: "m / -m final", context: "m inicial o interior / -m final", phone: "[m] / como n", description: "La -m final se pronuncia a todos los efectos como la grafía n.", examples: ["madre", "comida", "tiempo", "álbum", "currículum", "ultimátum"] },
    { id: "g_n", grapheme: "n", context: "General / ante vocal / final", phone: "[n]", description: "Alveolar nasal sonoro.", examples: ["noche", "junio", "carne", "cansado", "honra", "álbum", "álbum español"] },
    { id: "g_np", grapheme: "n + p, b, m, v", context: "Ante bilabial", phone: "[m]", description: "Bilabial nasal sonoro.", examples: ["en pie", "un bicho", "envidia", "conmigo", "inmóvil", "álbum pequeño", "con vergüenza"] },
    { id: "g_nf", grapheme: "n + f", context: "Ante labiodental", phone: "[ɱ]", description: "Labiodental nasal sonoro.", examples: ["infamia", "un festejo", "álbum fácil"] },
    { id: "g_nz", grapheme: "n + ce, ci, z", context: "Ante interdental", phone: "[ṇ]", description: "Interdental nasal sonoro.", examples: ["un cesto", "incesto", "incierto", "onza", "álbum celeste"], afiDiff: "Punto suscrito USAL" },
    { id: "g_nt", grapheme: "n + t, d", context: "Ante dental", phone: "[n̪]", description: "Dental nasal sonoro.", examples: ["cántaro", "andar", "dental", "un tiesto", "álbum total"] },
    { id: "g_nch", grapheme: "n + ch, ll, y, ñ", context: "Ante (pre)palatal", phone: "[nʲ]", description: "Palatalizado o palatoalveolar.", examples: ["concha", "cónyuge", "álbum llamativo", "un ñandú"] },
    { id: "g_nk", grapheme: "n + velar", context: "Ante ca/co/cu/que/qui/k/cr/cl/ga/go/gu/gue/gui/gr/gl/ge/gi/j", phone: "[ŋ]", description: "Nasal velar sonoro.", examples: ["cinco", "un kilo", "un gitano", "un jinete", "álbum genial", "un grito", "con crepitaciones"] },
    { id: "g_ny", grapheme: "ñ", context: "General", phone: "[ɲ]", description: "Palatal nasal sonoro.", examples: ["pequeño", "rebaño", "niño", "ñaque"] },
    { id: "g_p", grapheme: "p / -pt- / -ps- / -pc-", context: "Inicial, intervocálica o grupos cultos", phone: "[p] · [pt/βt/β̥t/t]", description: "-ps- → [ps, βs, β̥s, s]; -pc- → [pθ, βθ, β̥θ].", examples: ["papá", "copla", "séptimo", "concepto", "cápsula", "opción", "excepción"] },
    { id: "g_r1", grapheme: "r", context: "No inicial ni precedida de n, l, s", phone: "[ɾ]", description: "Alveolar vibrante simple sonora.", examples: ["toro", "pereza", "corto", "prieto", "cromo", "pobre"] },
    { id: "g_r2", grapheme: "r / rr", context: "Inicial, tras n/l/s, o rr", phone: "[r]", description: "Alveolar vibrante múltiple sonora.", examples: ["ratón", "roca", "honrado", "alrededor", "israelita", "cacharro", "corro"] },
    { id: "g_s", grapheme: "s", context: "General", phone: "[s]", description: "Alveolar fricativo sordo.", examples: ["sello", "sitio", "consejo", "aspirar", "esfera", "adiós"] },
    { id: "g_sson", grapheme: "s + sonora", context: "Ante consonante sonora (no d/r)", phone: "[z]", description: "Alveolar fricativo sonoro.", examples: ["esbelto", "mismo", "asno", "las vacas", "rasgo", "isla"] },
    { id: "g_sr", grapheme: "s + r", context: "Entre palabras o interior", phone: "[ɹr] / [r]", description: "Vibrante asibilada (o simplemente [r]).", examples: ["israelita", "los reyes", "dos reales"] },
    { id: "g_st", grapheme: "s + ce, ci, z, t", context: "Ante dental/interdental sorda", phone: "[s̪]", description: "Dentalizado fricativo sordo.", examples: ["pasta", "ascender", "los zapatos"] },
    { id: "g_sd", grapheme: "s + d", context: "Ante dental sonora", phone: "[z̪]", description: "Dentalizado fricativo sonorizado.", examples: ["desdén", "los dedos"] },
    { id: "g_t", grapheme: "t", context: "General", phone: "[t]", description: "Dental oclusivo sordo.", examples: ["tarde", "triste", "corto", "hasta"] },
    { id: "g_zt", grapheme: "z + t", context: "Seguida de t", phone: "[ṭ]", description: "Interdental oclusivo sordo.", examples: ["azteca", "hazte", "luz tibia"] },
    { id: "g_tl", grapheme: "t + l, m, n", context: "Ante l, m, n", phone: "[ð]", description: "Dentointerdental aproximante sonora.", examples: ["atlas", "atleta", "atmósfera", "etnología"] },
    { id: "g_x1", grapheme: "x + consonante", context: "Implosiva ante consonante", phone: "[s]", description: "Se reduce a [s].", examples: ["exponer", "explicar", "excepción"] },
    { id: "g_x2", grapheme: "x + vocal (o h + vocal)", context: "Secuencia /gs/", phone: "[ɣs] / [s]", description: "Suena [ɣs] o simplemente [s].", examples: ["examen", "exacto", "exótico", "éxito", "auxiliar", "exhalar", "exhibición", "exhaustivo"] },
    { id: "g_y1", grapheme: "y, hi + vocal", context: "Inicial tras pausa o tras n / l", phone: "[d͡ʒ]", description: "Africado (pre)palatal sonoro.", examples: ["hienas", "yoga", "yerno", "cónyuge", "el hierro", "un yunque", "con hielo"] },
    { id: "g_y2", grapheme: "y, hi + vocal", context: "En el resto de los casos", phone: "[j]", description: "Palatal aproximante sonora.", examples: ["bueyes", "mi yerno", "la hierba", "desayunar"] },
];

export const USAL_VS_IPA_DIFFS: USALVsIPADiff[] = [
    {
        id: "diff_stress",
        category: "Acento y pausas",
        usalSymbol: "á, é, í, ó, ú",
        usalMeaning: "Acento gráfico sobre la vocal tónica del grupo de intensidad.",
        ipaSymbol: "ˈ",
        ipaMeaning: "Barra vertical superior (U+02C8) antes de la sílaba tónica.",
        impact: "La USAL no usa [ˈ]; también admite doble acento en adverbios en -mente.",
        example: "comímos · cláraménte",
    },
    {
        id: "diff_pauses",
        category: "Acento y pausas",
        usalSymbol: "|  ||  |||",
        usalMeaning: "Pausa pequeña (coma), mayor (punto y coma / seguido) y muy marcada (punto final / dos puntos).",
        ipaSymbol: "|  ‖",
        ipaMeaning: "Grupo menor (U+007C) y grupo mayor / de entonación (U+2016).",
        impact: "El AFI no contempla la triple barra ||| ni vincula las pausas a signos ortográficos.",
    },
    {
        id: "diff_approx",
        category: "Consonantes",
        usalSymbol: "[β], [ð], [ɣ]",
        usalMeaning: "Aproximantes sonoras (bilabial, dentointerdental y velar).",
        ipaSymbol: "[β̞], [ð̞], [ɣ̞]",
        ipaMeaning: "Sin diacrítico son FRICATIVAS; la aproximante exige signo de descenso [◌̞].",
        impact: "Es la diferencia más frecuente al leer tablas del AFI frente a la convención hispánica.",
        example: "lobo [lóβo] · madre [máðɾe] · algo [álɣo]",
    },
    {
        id: "diff_thv",
        category: "Consonantes",
        usalSymbol: "[θ̬]",
        usalMeaning: "Interdental fricativa sonora (z + sonora).",
        ipaSymbol: "[ð]",
        ipaMeaning: "Letra dedicada para la fricativa dental sonora.",
        impact: "Como la USAL reserva [ð] para la aproximante de d, necesita sonorizar [θ] con [◌̬].",
        example: "juzgar [xuθ̬ɣáɾ] · diezmo [djéθ̬mo]",
    },
    {
        id: "diff_interdental",
        category: "Diacríticos",
        usalSymbol: "[ṇ], [ḷ], [ṭ]",
        usalMeaning: "Punto suscrito (◌̣, U+0323) para lugar interdental.",
        ipaSymbol: "No oficial",
        ipaMeaning: "El AFI carece de fila interdental independiente y no usa punto suscrito.",
        impact: "En la USAL distingue interdental [ṇ]/[ḷ] de dental [n̪]/[l̪] (puente dental U+032A).",
        example: "onza [óṇθa] · alzar [aḷθáɾ] · azteca [aṭtéka]",
    },
    {
        id: "diff_prepalatal",
        category: "Diacríticos",
        usalSymbol: "[nʲ], [lʲ]",
        usalMeaning: "Prepalatal / palatoalveolar (ante ch, y, ll, ñ).",
        ipaSymbol: "[◌ʲ]",
        ipaMeaning: "En AFI indica palatalización como articulación secundaria.",
        impact: "La USAL lo clasifica como punto de articulación propio (prepalatal) en nasales y laterales.",
        example: "concha [kónʲt͡ʃa] · colchón [kolʲt͡ʃón]",
    },
    {
        id: "diff_affricates",
        category: "Consonantes",
        usalSymbol: "[t͡ʃ], [d͡ʒ]",
        usalMeaning: "Serie propia de Africadas prepalatales.",
        ipaSymbol: "Sin sección",
        ipaMeaning: "La tabla pulmonar principal del AFI 2020 no tiene fila de africadas ni columna prepalatal.",
        impact: "En el AFI se analizan como combinaciones alveolar + postalveolar con barra de ligadura.",
    },
    {
        id: "diff_dental_stops",
        category: "Consonantes",
        usalSymbol: "[t], [d]",
        usalMeaning: "Oclusivas dentales sin puente dental.",
        ipaSymbol: "[t̪], [d̪]",
        ipaMeaning: "Sin diacrítico [t, d] son alveolares en el AFI.",
        impact: "No añadas [◌̪] a [t, d] en transcripción USAL; resérvalo para [n̪, l̪, s̪, z̪].",
    },
    {
        id: "diff_vowels",
        category: "Vocales",
        usalSymbol: "[a̠], [a̟], [i̞]",
        usalMeaning: "A velar, A palatal e I abierta con diacríticos sobre las letras básicas.",
        ipaSymbol: "[ɑ], [a], [ɪ]",
        ipaMeaning: "Símbolos vocálicos propios dentro del trapecio del AFI.",
        impact: "La USAL además descarta [ɔ] porque Navarro Tomás y Álvarez González discrepan en sus contextos.",
        example: "baúl [ba̠úl] · aire [a̟i̯ɾe] · rico [rí̞ko]",
    },
    {
        id: "diff_glides",
        category: "Vocales",
        usalSymbol: "[j, w] vs [i̯, u̯]",
        usalMeaning: "Semiconsonantes (principio de diptongo) vs semivocales (final de diptongo).",
        ipaSymbol: "[j, w] (cons.)",
        ipaMeaning: "En AFI [j] es consonante palatal y [w] aproximante labiovelar (Otros símbolos).",
        impact: "En los diptongos crecientes la USAL los integra como variantes de /i/ y /u/.",
        example: "cielo [θjélo] · caigo [ká̟i̯ɣo] · pausa [pá̠u̯sa]",
    },
    {
        id: "diff_superscripts",
        category: "Diacríticos",
        usalSymbol: "[ᵝ̥], [ᶞ], [ᶞ̥], [ˣ]",
        usalMeaning: "Consonantes relajadas (y ensordecidas) en superíndice.",
        ipaSymbol: "No estándar",
        ipaMeaning: "No figuran como símbolos relajados oficiales en la tabla AFI 2020.",
        impact: "Se usan en grafías cultas abs/obs/subs, -ado, -d final y -j final absoluta.",
        example: "Madrid [maðɾíᶞ̥] · reloj [relóˣ]",
    },
    {
        id: "diff_resyllab",
        category: "Fonosintaxis",
        usalSymbol: "—  y  ‿",
        usalMeaning: "Guion largo para enlace cons.+vocal; arco inferior para sinalefa vocálica.",
        ipaSymbol: "‿  y  .",
        ipaMeaning: "El AFI usa ‿ para ausencia de corte y el punto (.) para límite silábico.",
        impact: "En USAL el guion señala resilabificación interléxica y el arco une vocales.",
        example: "ponér — áɣwa · la‿i̯ɣlésja",
    },
    {
        id: "diff_g",
        category: "Tipografía",
        usalSymbol: "g (dos pisos)",
        usalMeaning: "Forma habitual en la notación hispánica y en la USAL.",
        ipaSymbol: "ɡ (U+0261)",
        ipaMeaning: "El AFI estándar exige la letra g de un solo piso (opuesta a ɡ/g).",
        impact: "Nuestro evaluador acepta tanto [g] como [ɡ] para que no pierdas puntos por la tipografía.",
    },
];

export const USAL_TRANSCRIPTION_CRITERIA: USALTranscriptionCriterion[] = [
    {
        id: "crit_j",
        title: "Realización aproximante de [j]",
        summary: "Aproximante palatal sonora fuera de pausa, n o l.",
        detail: "Para las grafías y o hi + vocal se distingue [d͡ʒ] africada prepalatal (tras #, n o l) frente a [j] aproximante palatal en el resto de los contextos.",
    },
    {
        id: "crit_sr",
        title: "Secuencia s + r",
        summary: "Vibrante asibilada en contacto.",
        detail: "Según el nivel de detalle, se admite [ɹr] (asibilada), [ɹ] aproximante alveolar o [r] múltiple en ejemplos como israelita o dos reales.",
    },
    {
        id: "crit_relaxed",
        title: "Relajadas en superíndice",
        summary: "Matiz fino para consonantes debilitadas.",
        detail: "En transcripción estrecha se emplean [ᵝ̥] (abs/obs/subs), [ᶞ] (-ado y -d final culta), [ᶞ̥] (-d final corriente) y [ˣ] (-j final absoluta).",
    },
    {
        id: "crit_tejuro",
        title: "Alcance fonosintáctico de [ɛ] y [i̞]",
        summary: "Las reglas actúan entre palabras.",
        detail: "La abertura de /e/ ante [x] o [r] se aplica también a través de frontera de palabra dentro del grupo fónico, como en te juro [tɛ xúɾo].",
    },
];

export const USAL_COMPLEMENTARY_RULES: USALComplementaryRule[] = [
    {
        number: 1,
        title: "Sin mayúsculas ni puntuación",
        summary: "No se utilizan mayúsculas, signos de puntuación tradicionales (, : ; ( ¿ ¡ etc.) ni el guion de final de línea.",
        examples: ["En Madrid, ¿qué dices? → solo minúsculas y barras de pausa"],
    },
    {
        number: 2,
        title: "Grupos de intensidad y acento gráfico",
        summary: "Las sílabas se agrupan bajo un solo acento fonético señalado con tilde aguda (´) sobre la vocal tónica. Algunas palabras (adverbios en -mente) llevan dos acentos; los clíticos nunca llevan acento.",
        examples: ["comímos (1 grupo)", "las patátas (2)", "donde te díje (3)", "cláraménte · ágilménte · próntaménte"],
    },
    {
        number: 3,
        title: "Pausas y grupos fónicos",
        summary: "Las pausas se marcan con líneas verticales. Los sonidos entre dos pausas forman un grupo fónico (suelen tener entre 8 y 11 sílabas en español).",
        examples: ["| pausa pequeña (coma o sin signo)", "|| pausa mayor (punto y coma / seguido)", "||| pausa muy marcada (punto final, dos puntos, aparte)"],
    },
    {
        number: 4,
        title: "Fonosintaxis dentro del grupo fónico",
        summary: "a) Consonante final + vocal siguiente: se resilabifica con guion (—). b) Asimilación consonante–consonante. c) Influencia vocal–consonante / vocal–vocal. d) Sinalefa con arco inferior (‿); imposible si una vocal más cerrada queda entre dos más abiertas.",
        examples: [
            "[ponéɾ — áɣwa] · [mál — o βjén]",
            "[máz βéθes] · [páθ tjéne]",
            "[tɛ xúɾo] · [bá ótɾo]",
            "[la‿i̯ɣlésja] · [mj‿amíɣo] · [bá‿e̯n̪ tɾén]",
            "[bí a lóla] / [bj‿á lóla] · [komí óstɾas] / [komj‿óstɾas]",
            "[bíβa‿eu̯ɾópa] · pero [bilβáo antíɣwo] · [mãnólo j eɾnésto]",
        ],
    },
    {
        number: 5,
        title: "Entonación",
        summary: "Aunque puede marcarse mediante flechas para distinguir interrogativas de asertivas, de momento se prescinde de la entonación en las transcripciones.",
        examples: ["Sin flechas tonales en las prácticas actuales."],
    },
];

export const USAL_ATONAL_WORDS: USALAtonalCategory[] = [
    { number: 1, category: "Artículo determinado", items: "el, la, los, las", exception: "El indeterminado (un, una, unos, unas) sí es tónico." },
    { number: 2, category: "Pronombres clíticos", items: "Personales en acusativo o dativo (me, te, se, lo, la, le, nos, os, los, las, les)" },
    { number: 3, category: "Relativos", items: "que, quien, donde, cuando, cuanto, como, etc.", exception: "Cuando tienen valor interrogativo o exclamativo son tónicos." },
    { number: 4, category: "Adjetivos posesivos", items: "Posesivos átonos (mi, tu, su, nuestro…)" },
    { number: 5, category: "Preposiciones", items: "a, ante, bajo, con, de, en, para, por, sin…", exception: "Excepto «según», que sí es tónica." },
    { number: 6, category: "Conjunciones", items: "y, o, que, pero, si, porque…" },
];

export const USAL_GUIDE_STEPS: USALGuideStep[] = [
    {
        step: 1,
        title: "Limpiar el texto",
        summary: "Elimina mayúsculas, signos de puntuación (, ; : ¿ ¡ .) y guiones de final de línea.",
        ruleRef: "Normas complementarias · §1",
        before: "En Madrid, ¿qué dices?",
        after: "en maðɾíᶞ̥ | ké ðíθes",
        checklist: ["Todo en minúsculas", "Sin comas, interrogaciones ni puntos", "Solo signos fonéticos y barras de pausa"],
    },
    {
        step: 2,
        title: "Agrupar por intensidad y acentuar",
        summary: "Deja átonos los clíticos (artículos determinados, pronombres, preposiciones salvo según, conjunciones, relativos y posesivos) y pon tilde aguda (´) sobre la vocal tónica de cada grupo.",
        ruleRef: "Normas complementarias · §2 y Palabras átonas",
        before: "donde te dije / claramente",
        after: "donde te díje / cláraménte",
        checklist: ["Usa acento gráfico (´), nunca [ˈ]", "Los adverbios en -mente llevan dos acentos", "El artículo indeterminado (un/una) y «según» sí llevan acento"],
    },
    {
        step: 3,
        title: "Marcar pausas y grupos fónicos",
        summary: "Delimita los grupos fónicos (habitualmente 8–11 sílabas) con barras verticales según la duración de la pausa.",
        ruleRef: "Normas complementarias · §3",
        before: "pausa breve / mayor / final",
        after: "|   ||   |||",
        checklist: ["| para pausa pequeña (coma o implícita)", "|| para pausa mayor (punto y coma / seguido)", "||| para pausa muy marcada (punto final / dos puntos)"],
    },
    {
        step: 4,
        title: "Elegir los alófonos vocálicos",
        summary: "Aplica las coincidencias Navarro Tomás + Álvarez González: [a̠/a̟], [ɛ], [i̞], semiconsonantes [j, w], semivocales [i̯, u̯] y nasalización clara [ã ẽ ĩ õ ũ].",
        ruleRef: "Fonos vocálicos",
        before: "herrería · enseres · maullaríais",
        after: "ɛrería · ẽnséɾes · ma̠u̯ʎaɾía̟i̯s",
        checklist: ["[o] siempre sin variantes", "No marques vocales relajadas [ᵃ ᵉ ⁱ ᵒ ᵘ]", "Sin nasalización en anillo, enero ni en diptongos (miento, neumático)"],
    },
    {
        step: 5,
        title: "Aplicar los alófonos consonánticos",
        summary: "Distingue oclusivas [b, d, g] vs aproximantes [β, ð, ɣ], asimilaciones de /n/ y /l/, sonorizaciones de /s/ y /z/, vibrantes [ɾ/r] y africadas [t͡ʃ, d͡ʒ].",
        ruleRef: "Consonantes y grafías",
        before: "un buen vino · juzgar · desdén",
        after: "úm bwém bíno · xuθ̬ɣáɾ · dez̪ðén",
        checklist: ["Punto suscrito [ṇ, ḷ, ṭ] para interdental", "Puente dental [n̪, l̪, s̪, z̪] para dental", "No añadas [◌̪] a [t, d] ni [◌̞] a [β, ð, ɣ]"],
    },
    {
        step: 6,
        title: "Resolver la fonosintaxis",
        summary: "Dentro del grupo fónico, enlaza consonante final con vocal siguiente mediante guion largo (—) y une vocales contiguas en sinalefa con arco inferior (‿), salvo si queda una cerrada entre abiertas.",
        ruleRef: "Normas complementarias · §4",
        before: "poner agua · la iglesia · Bilbao antiguo",
        after: "ponéɾ — áɣwa · la‿i̯ɣlésja · bilβáo antíɣwo",
        checklist: ["Enlace cons.+vocal: [—]", "Sinalefa posible: [‿] (con desplazamiento acentual si hace falta)", "Sin entonación (flechas omitidas de momento)"],
    },
];

export const USAL_VOWEL_PRACTICE_LIST: { orthography: string; transcription: string; focus: string }[] = [
    { orthography: "construcción", transcription: "konstɾuɣθjón", focus: "cc → [ɣθ] · i semicons. [j]" },
    { orthography: "enseres", transcription: "ẽnséɾes", focus: "# + e + nasal implosiva → [ẽ]" },
    { orthography: "herrería", transcription: "ɛrería", focus: "e ante [r] múltiple → [ɛ] · hiato [ía]" },
    { orthography: "naufragio", transcription: "na̠u̯fɾáxjo", focus: "a ante [u̯] → [a̠] · [u̯] semivocal · [j] semicons." },
    { orthography: "aumentaré", transcription: "a̠u̯men̪taɾé", focus: "a ante [u̯] → [a̠] · n ante t → [n̪]" },
    { orthography: "tahúres", transcription: "ta̠úɾes", focus: "a ante vocal velar [ú] → [a̠] · hiato" },
    { orthography: "maullaríais", transcription: "ma̠u̯ʎaɾía̟i̯s", focus: "[a̠u̯] · [ʎ] · hiato [ía] · [a̟i̯]" },
    { orthography: "irrisorio", transcription: "i̞ri̞sóɾjo", focus: "ambas i tocan [r] → [i̞] · [j] semicons." },
    { orthography: "miembro", transcription: "mjémbɾo", focus: "sin nasalización en diptongo · n+b → [m]" },
    { orthography: "burrito", transcription: "buri̞to", focus: "i tras [r] → [i̞]" },
    { orthography: "piano", transcription: "pjáno", focus: "i principio diptongo → [j]" },
    { orthography: "carruaje", transcription: "karwáxe", focus: "rr → [r] · u principio diptongo → [w]" },
    { orthography: "pentágono", transcription: "pen̪táɣono", focus: "e sin nasalizar · n+t → [n̪] · g → [ɣ]" },
    { orthography: "cántaro", transcription: "kán̪taɾo", focus: "n+t → [n̪] · r simple [ɾ]" },
    { orthography: "Egipto", transcription: "ɛxípto", focus: "e ante [x] → [ɛ] · -pt- → [pt] (o [βt/β̥t/t])" },
    { orthography: "ejemplar", transcription: "ɛxempláɾ", focus: "e ante [x] → [ɛ] · r final simple [ɾ]" },
    { orthography: "ajoarriero", transcription: "axoarjéɾo", focus: "rr → [r] · i en diptongo [j] · r simple [ɾ]" },
    { orthography: "enemigo", transcription: "enemíɣo", focus: "n no es implosiva: NO se nasaliza [e]" },
];

export const USAL_KEYBOARD_GROUPS: USALKeyboardGroup[] = [
    {
        id: "vowels",
        label: "Vocales y tildes",
        hint: "Incluye acento gráfico USAL, alófonos abiertos/palatales/velares y vocales nasalizadas.",
        keys: [
            { token: "a", label: "a" },
            { token: "e", label: "e" },
            { token: "i", label: "i" },
            { token: "o", label: "o" },
            { token: "u", label: "u" },
            { token: "á", label: "á" },
            { token: "é", label: "é" },
            { token: "í", label: "í" },
            { token: "ó", label: "ó" },
            { token: "ú", label: "ú" },
            { token: "a̠", label: "a̠" },
            { token: "a̟", label: "a̟" },
            { token: "ɛ", label: "ɛ" },
            { token: "i̞", label: "i̞" },
            { token: "i̯", label: "i̯" },
            { token: "u̯", label: "u̯" },
            { token: "e̯", label: "e̯" },
            { token: "ã", label: "ã" },
            { token: "ẽ", label: "ẽ" },
            { token: "ĩ", label: "ĩ" },
            { token: "õ", label: "õ" },
            { token: "ũ", label: "ũ" },
            { token: "j", label: "j" },
            { token: "w", label: "w" },
        ],
    },
    {
        id: "consonants",
        label: "Consonantes USAL",
        hint: "Todos los fonos consonánticos del español estándar según la convención de la USAL.",
        keys: [
            { token: "b", label: "b" },
            { token: "β", label: "β" },
            { token: "β̥", label: "β̥" },
            { token: "d", label: "d" },
            { token: "ð", label: "ð" },
            { token: "ð̥", label: "ð̥" },
            { token: "f", label: "f" },
            { token: "g", label: "g" },
            { token: "ɣ", label: "ɣ" },
            { token: "k", label: "k" },
            { token: "l", label: "l" },
            { token: "ḷ", label: "ḷ" },
            { token: "l̪", label: "l̪" },
            { token: "lʲ", label: "lʲ" },
            { token: "ʎ", label: "ʎ" },
            { token: "m", label: "m" },
            { token: "ɱ", label: "ɱ" },
            { token: "n", label: "n" },
            { token: "ṇ", label: "ṇ" },
            { token: "n̪", label: "n̪" },
            { token: "nʲ", label: "nʲ" },
            { token: "ɲ", label: "ɲ" },
            { token: "ŋ", label: "ŋ" },
            { token: "p", label: "p" },
            { token: "ɾ", label: "ɾ" },
            { token: "r", label: "r" },
            { token: "ɹ", label: "ɹ" },
            { token: "s", label: "s" },
            { token: "s̪", label: "s̪" },
            { token: "z", label: "z" },
            { token: "z̪", label: "z̪" },
            { token: "t", label: "t" },
            { token: "ṭ", label: "ṭ" },
            { token: "θ", label: "θ" },
            { token: "θ̬", label: "θ̬" },
            { token: "x", label: "x" },
            { token: "t͡ʃ", label: "t͡ʃ" },
            { token: "d͡ʒ", label: "d͡ʒ" },
            { token: "ᵝ̥", label: "ᵝ̥" },
            { token: "ᶞ", label: "ᶞ" },
            { token: "ᶞ̥", label: "ᶞ̥" },
            { token: "ˣ", label: "ˣ" },
        ],
    },
    {
        id: "diacritics",
        label: "Diacríticos",
        hint: "Se aplican sobre el último símbolo escrito.",
        keys: [
            { token: "\u0301", label: "◌́ acento", isMark: true },
            { token: "\u0303", label: "◌̃ nasal", isMark: true },
            { token: "\u0323", label: "◌̣ interd.", isMark: true },
            { token: "\u032A", label: "◌̪ dental", isMark: true },
            { token: "\u032C", label: "◌̬ sonora", isMark: true },
            { token: "\u0325", label: "◌̥ sorda", isMark: true },
            { token: "\u032F", label: "◌̯ asiláb.", isMark: true },
            { token: "\u0320", label: "◌̠ velar", isMark: true },
            { token: "\u031F", label: "◌̟ palat.", isMark: true },
            { token: "\u031E", label: "◌̞ abierta", isMark: true },
            { token: "\u02B2", label: "ʲ prepal.", isMark: true },
        ],
    },
    {
        id: "prosody",
        label: "Enlace y pausas",
        hint: "Normas complementarias de la Universidad de Salamanca.",
        keys: [
            { token: " — ", label: "— enlace" },
            { token: "‿", label: "‿ sinalefa" },
            { token: " | ", label: "| breve" },
            { token: " || ", label: "|| mayor" },
            { token: " ||| ", label: "||| final" },
            { token: " ", label: "espacio" },
        ],
    },
];
