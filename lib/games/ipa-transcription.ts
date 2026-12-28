import type { GameLanguage } from "@/components/LanguageProvider";
import { splitGraphemeClusters } from "./ipa-keyboard";

export type TranscriptionLanguage = GameLanguage | "fr";
export type TranscriptionMode = "broad" | "narrow";
export type USALPracticeCategory = "vowels" | "consonants" | "phonosyntax";

/**
 * Schema for word transcription entries following the Universidad de Salamanca (USAL) convention.
 */
export interface TranscriptionEntry {
    id: string;
    language: TranscriptionLanguage;
    orthography: string;
    gloss?: Partial<Record<GameLanguage, string>>;
    broad: string; // phonological transcription without slashes, e.g. "ˈpeɾo"
    narrow?: string; // USAL phonetic transcription without brackets, e.g. "ẽnséɾes"
    focusIds: string[]; // IPAItem IDs or USAL phone IDs highlighted by this word
    category?: USALPracticeCategory;
    acceptAlternatives?: string[];
    usalNote?: string;
    hint?: string;
    sourceDoc?: string;
}

/**
 * Schema for contrastive minimal pair / allophonic opposition entries following the USAL convention.
 */
export interface MinimalPairEntry {
    id: string;
    language: TranscriptionLanguage;
    wordA: string;
    ipaA: string;
    wordB: string;
    ipaB: string;
    contrastItemIds: [string, string]; // The two contrasting symbols/IDs
    contrastLabels?: [string, string];
    featureNote?: Partial<Record<GameLanguage, string>>;
    category?: string;
    sourceDoc?: string;
    isAllophonicContrast?: boolean;
}

export interface TranscriptionDiffToken {
    expected?: string;
    actual?: string;
    status: "match" | "mismatch" | "missing" | "extra";
}

export interface TranscriptionEvaluation {
    exactMatch: boolean;
    normalizedExpected: string;
    normalizedActual: string;
    accuracy: number;
    tokens: TranscriptionDiffToken[];
}

export interface USALTranscriptionEvaluation extends TranscriptionEvaluation {
    matchedTarget: string;
    usedAlternative: boolean;
}

export const TRANSCRIPTION_MODE_STATUS = "ready" as const;

/** Curated USAL bank (36 entries covering vowels, consonants, and phonosyntax). */
export const TRANSCRIPTION_BANK: TranscriptionEntry[] = [
    // --- 18 Vowel Practice Words ---
    {
        id: "usal_v_01",
        language: "es",
        orthography: "construcción",
        broad: "konstɾukθjon",
        narrow: "konstɾuɣθjón",
        focusIds: ["p_ɣ", "p_θ", "p_j"],
        category: "vowels",
        hint: "Revisa el grupo culto cc y la vocal i en principio de diptongo.",
        usalNote: "En pronunciación corriente cc → [ɣθ]; la i forma principio de diptongo [j]. No hay nasalización clara en o porque no sigue a pausa ni va entre nasales.",
        sourceDoc: "Fonos vocálicos · Grafías",
    },
    {
        id: "usal_v_02",
        language: "es",
        orthography: "enseres",
        broad: "enseɾes",
        narrow: "ẽnséɾes",
        focusIds: ["v_e", "p_ɾ"],
        category: "vowels",
        hint: "Vocal tras pausa seguida de nasal implosiva.",
        usalNote: "Nasalización clara [ẽ] por estar tras pausa (#) y seguida de nasal final de sílaba. La r intervocálica es simple [ɾ].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_03",
        language: "es",
        orthography: "herrería",
        broad: "ereɾia",
        narrow: "ɛrería",
        focusIds: ["v_ɛ", "p_r", "p_ɾ"],
        category: "vowels",
        hint: "Observa la e seguida de erre múltiple [r].",
        usalNote: "/e/ se realiza [ɛ] abierta cuando le sigue [r] (erre múltiple). La í tónica en hiato se mantiene [í].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_04",
        language: "es",
        orthography: "naufragio",
        broad: "naufɾaxjo",
        narrow: "na̠u̯fɾáxjo",
        focusIds: ["v_a", "v_u", "p_x", "p_j"],
        category: "vowels",
        hint: "a ante semivocal velar y dos diptongos.",
        usalNote: "a ante semivocal velar [u̯] se retrae [a̠]. En -gio, la i es principio de diptongo [j] y g + i suena [x].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_05",
        language: "es",
        orthography: "aumentaré",
        broad: "aumentaɾe",
        narrow: "a̠u̯men̪taɾé",
        focusIds: ["v_a", "v_u", "p_n"],
        category: "vowels",
        hint: "Diptongo decreciente au y asimilación de n ante t.",
        usalNote: "[a̠] velar ante [u̯] semivocal; n + t se dentaliza en [n̪]. La e de -men- no se nasaliza porque no va entre nasales ni tras pausa.",
        sourceDoc: "Fonos vocálicos · Grafías",
    },
    {
        id: "usal_v_06",
        language: "es",
        orthography: "tahúres",
        broad: "tauɾes",
        narrow: "ta̠úɾes",
        focusIds: ["v_a", "v_u", "p_ɾ"],
        category: "vowels",
        hint: "Hiato con h muda: vocal abierta ante vocal velar.",
        usalNote: "La h es muda; a ante vocal velar [ú] se realiza [a̠], igual que en «baúl» y «ahogo».",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_07",
        language: "es",
        orthography: "maullaríais",
        broad: "mauʎaɾiais",
        narrow: "ma̠u̯ʎaɾía̟i̯s",
        focusIds: ["v_a", "p_ʎ", "v_i"],
        category: "vowels",
        hint: "Combina [a̠u̯], lateral palatal [ʎ], hiato [ía] y [a̟i̯].",
        usalNote: "Muestra las dos variantes contextuales de /a/: [a̠] velar ante [u̯] y [a̟] palatal ante [i̯].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_08",
        language: "es",
        orthography: "irrisorio",
        broad: "irisoɾjo",
        narrow: "i̞ri̞sóɾjo",
        focusIds: ["v_i", "p_r", "p_ɾ", "p_j"],
        category: "vowels",
        hint: "Las dos primeras íes están en contacto con [r].",
        usalNote: "/i/ se realiza [i̞] (abierta/palatal) cuando va precedida o seguida de [r]. La i de -rio es semiconsonante [j].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_09",
        language: "es",
        orthography: "miembro",
        broad: "mjembɾo",
        narrow: "mjémbɾo",
        focusIds: ["p_j", "p_m", "p_b"],
        category: "vowels",
        hint: "Recuerda la nota sobre diptongos y nasalización.",
        usalNote: "La falta de contacto directo con las dos nasales impide la nasalización en diptongos (igual que «miento» y «neumático»). n+b/m+b → [m] y b tras nasal → [b].",
        sourceDoc: "Fonos vocálicos · Nasalización",
    },
    {
        id: "usal_v_10",
        language: "es",
        orthography: "burrito",
        broad: "burito",
        narrow: "buri̞to",
        focusIds: ["p_r", "v_i"],
        category: "vowels",
        hint: "i precedida de erre múltiple [r].",
        usalNote: "La [i] precedida de [r] se abre a [i̞]. En USAL [t] es dental sin puente [◌̪].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_11",
        language: "es",
        orthography: "piano",
        broad: "pjano",
        narrow: "pjáno",
        focusIds: ["p_j"],
        category: "vowels",
        hint: "Diptongo creciente ia.",
        usalNote: "La i en principio de diptongo es semiconsonante [j]. No hay nasalización en [á] ni en [o].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_12",
        language: "es",
        orthography: "carruaje",
        broad: "karwaxe",
        narrow: "karwáxe",
        focusIds: ["p_r", "p_w", "p_x"],
        category: "vowels",
        hint: "Diptongo creciente ua tras erre múltiple.",
        usalNote: "rr → [r], u en principio de diptongo → [w], j → [x].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_13",
        language: "es",
        orthography: "pentágono",
        broad: "pentagono",
        narrow: "pen̪táɣono",
        focusIds: ["p_n", "p_ɣ"],
        category: "vowels",
        hint: "n antes de t y g intervocálica.",
        usalNote: "n + t → [n̪] dental; g entre vocales → [ɣ] aproximante velar sonora (sin diacrítico [◌̞]).",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_14",
        language: "es",
        orthography: "cántaro",
        broad: "kantaɾo",
        narrow: "kán̪taɾo",
        focusIds: ["p_n", "p_ɾ"],
        category: "vowels",
        hint: "Esdrújula con n ante t.",
        usalNote: "n + t → [n̪] dental; r intervocálica → [ɾ]. Según la nota 2, no se marca relajación vocálica en la átona intermedia.",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_15",
        language: "es",
        orthography: "Egipto",
        broad: "exipto",
        narrow: "ɛxípto",
        acceptAlternatives: ["ɛxíβto", "ɛxíβ̥to", "ɛxíto"],
        focusIds: ["v_ɛ", "p_x"],
        category: "vowels",
        hint: "Recuerda la e seguida de [x] y las variantes de -pt-.",
        usalNote: "E seguida de [x] → [ɛ]. El grupo -pt- admite [pt], [βt], [β̥t] o [t] según la convención de la USAL.",
        sourceDoc: "Fonos vocálicos · Grafías",
    },
    {
        id: "usal_v_16",
        language: "es",
        orthography: "ejemplar",
        broad: "exemplaɾ",
        narrow: "ɛxempláɾ",
        focusIds: ["v_ɛ", "p_x", "p_ɾ"],
        category: "vowels",
        hint: "Primera e ante [x]; final -r simple.",
        usalNote: "La primera e ante [x] se abre a [ɛ]; la r final es vibrante simple [ɾ].",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_17",
        language: "es",
        orthography: "ajoarriero",
        broad: "axoarjeɾo",
        narrow: "axoarjéɾo",
        acceptAlternatives: ["axoari̞éɾo"],
        focusIds: ["p_x", "p_r", "p_j", "p_ɾ"],
        category: "vowels",
        hint: "j → [x], rr → [r], diptongo ie y r simple [ɾ].",
        usalNote: "En -rrie-, la i es principio de diptongo [j] y a la vez sigue a [r] múltiple; ambas realizaciones ([j] e [i̞]) se aceptan.",
        sourceDoc: "Fonos vocálicos",
    },
    {
        id: "usal_v_18",
        language: "es",
        orthography: "enemigo",
        broad: "enemigo",
        narrow: "enemíɣo",
        focusIds: ["p_ɣ"],
        category: "vowels",
        hint: "¡Trampa clásica! ¿Se nasaliza la primera e?",
        usalNote: "NO hay nasalización en la primera e porque la n no es final de sílaba (e-ne-mi-go, igual que «anillo» y «enero» en la nota 1). g → [ɣ].",
        sourceDoc: "Fonos vocálicos · Nasalización",
    },

    // --- Consonantes y grafías clave ---
    {
        id: "usal_c_01",
        language: "es",
        orthography: "juzgar",
        broad: "xuθgaɾ",
        narrow: "xuθ̬ɣáɾ",
        focusIds: ["p_θ", "p_ɣ", "p_ɾ"],
        category: "consonants",
        hint: "z seguida de consonante sonora.",
        usalNote: "z + sonora → [θ̬] (interdental fricativa sonora). La g tras consonante no nasal se realiza [ɣ] aproximante.",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_02",
        language: "es",
        orthography: "azteca",
        broad: "aθteka",
        narrow: "aṭtéka",
        focusIds: ["p_t"],
        category: "consonants",
        hint: "Grupo z + t (interdental oclusiva sorda).",
        usalNote: "z + t → [ṭ] (interdental oclusiva sorda con punto suscrito USAL). También se admite la realización [aθtéka].",
        acceptAlternatives: ["aθtéka"],
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_03",
        language: "es",
        orthography: "desdén",
        broad: "desden",
        narrow: "dez̪ðén",
        focusIds: ["p_z", "p_ð"],
        category: "consonants",
        hint: "s + d se sonoriza y se dentaliza.",
        usalNote: "s + d → [z̪] (dentalizada fricativa sonorizada). La d tras s se realiza aproximante [ð].",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_04",
        language: "es",
        orthography: "alzar",
        broad: "alθaɾ",
        narrow: "aḷθáɾ",
        focusIds: ["p_l", "p_θ"],
        category: "consonants",
        hint: "Asimilación de l ante z.",
        usalNote: "l + z, ce, ci → [ḷ] lateral interdental sonora (punto suscrito USAL).",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_05",
        language: "es",
        orthography: "colchón",
        broad: "kolt͡ʃon",
        narrow: "kolʲt͡ʃón",
        focusIds: ["p_l"],
        category: "consonants",
        hint: "l ante africada prepalatal ch.",
        usalNote: "l + ch, y, ll, ñ → [lʲ] lateral prepalatal / palatoalveolar sonora.",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_06",
        language: "es",
        orthography: "cónyuge",
        broad: "konjuxe",
        narrow: "kónʲd͡ʒuxe",
        focusIds: ["p_n", "p_x"],
        category: "consonants",
        hint: "y precedida de n + asimilación de n ante prepalatal.",
        usalNote: "y precedida de n o l → [d͡ʒ] africada prepalatal sonora; a su vez n se prepalataliza en [nʲ].",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_07",
        language: "es",
        orthography: "infamia",
        broad: "infamja",
        narrow: "ĩɱfámja",
        focusIds: ["p_ɱ", "p_j"],
        category: "consonants",
        hint: "n + f se labiodentaliza; vocal tras pausa ante nasal implosiva.",
        usalNote: "n + f → [ɱ] nasal labiodental sonora; i inicial tras pausa seguida de nasal implosiva se nasaliza [ĩ].",
        sourceDoc: "Grafías · Nasalización",
    },
    {
        id: "usal_c_08",
        language: "es",
        orthography: "onza",
        broad: "onθa",
        narrow: "õṇθa",
        focusIds: ["p_n", "p_θ"],
        category: "consonants",
        hint: "Vocal inicial ante nasal implosiva + n ante z.",
        usalNote: "o → [õ] (tras pausa seguida de nasal implosiva) y n + z → [ṇ] interdental nasal sonora.",
        sourceDoc: "Grafías · Nasalización",
    },
    {
        id: "usal_c_09",
        language: "es",
        orthography: "hueso",
        broad: "weso",
        narrow: "ɣwéso",
        focusIds: ["p_ɣ", "p_w"],
        category: "consonants",
        hint: "Grafía hu + vocal.",
        usalNote: "En la convención de la USAL, hu + vocal suele pronunciarse [ɣw] + vocal.",
        sourceDoc: "Grafías",
    },
    {
        id: "usal_c_10",
        language: "es",
        orthography: "israelita",
        broad: "isɾaelita",
        narrow: "izɹrelíta",
        acceptAlternatives: ["isrelíta", "iɹrelíta", "iɹelíta"],
        focusIds: ["p_ɹ", "p_r"],
        category: "consonants",
        hint: "Secuencia s + r.",
        usalNote: "La secuencia s + r puede transcribirse con asibilada [ɹr], con aproximante [ɹ] o simplemente con [r].",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_11",
        language: "es",
        orthography: "Madrid",
        broad: "maðɾið",
        narrow: "maðɾíᶞ̥",
        acceptAlternatives: ["maðɾíð", "maðɾíᶞ", "maðɾíð̥"],
        focusIds: ["p_ð", "p_ɾ"],
        category: "consonants",
        hint: "Recuerda los 3 registros de -d final absoluta.",
        usalNote: "Esmerada: [ð] · culta relajada: [ᶞ] · corriente ensordecida y relajada: [ᶞ̥] (también se admite [ð̥]).",
        sourceDoc: "Consonantes · Grafías",
    },
    {
        id: "usal_c_12",
        language: "es",
        orthography: "claramente",
        broad: "klaɾamente",
        narrow: "kláɾamén̪te",
        focusIds: ["p_ɾ", "p_n"],
        category: "consonants",
        hint: "Adverbio en -mente: doble grupo de intensidad.",
        usalNote: "Los adverbios en -mente llevan dos acentos gráficos y forman dos grupos de intensidad. Además n + t → [n̪].",
        sourceDoc: "Normas complementarias",
    },

    // --- Fonosintaxis y frases ---
    {
        id: "usal_p_01",
        language: "es",
        orthography: "donde te dije",
        broad: "dondetedixe",
        narrow: "don̪de te ðíxe",
        focusIds: ["p_n", "p_ð", "p_x"],
        category: "phonosyntax",
        hint: "Solo «dije» es tónico; «donde» (relativo) y «te» (clítico) son átonos.",
        usalNote: "Relativo y pronombre clítico sin acento; d inicial de «dije» tras vocal → [ð].",
        sourceDoc: "Normas complementarias · §2",
    },
    {
        id: "usal_p_02",
        language: "es",
        orthography: "poner agua",
        broad: "poneɾagwa",
        narrow: "ponéɾ — áɣwa",
        focusIds: ["p_ɾ", "p_ɣ", "p_w"],
        category: "phonosyntax",
        hint: "Consonante final de palabra ante vocal inicial.",
        usalNote: "Resilabificación marcada con guion largo (—): la r deja de trabar su sílaba y forma sílaba con la á siguiente.",
        sourceDoc: "Normas complementarias · §4a",
    },
    {
        id: "usal_p_03",
        language: "es",
        orthography: "más veces",
        broad: "masbeθes",
        narrow: "máz βéθes",
        focusIds: ["p_z", "p_β", "p_θ"],
        category: "phonosyntax",
        hint: "s final ante consonante sonora b/v.",
        usalNote: "La s final se sonoriza en [z] por contacto con [β] (aproximante bilabial sonora).",
        sourceDoc: "Normas complementarias · §4b",
    },
    {
        id: "usal_p_04",
        language: "es",
        orthography: "te juro",
        broad: "texuɾo",
        narrow: "tɛ xúɾo",
        focusIds: ["v_ɛ", "p_x", "p_ɾ"],
        category: "phonosyntax",
        hint: "Influencia vocálica entre palabras (regla §4c).",
        usalNote: "La e de «te» (clítico átono) se abre a [ɛ] por contacto con [x] inicial de «juro».",
        sourceDoc: "Normas complementarias · §4c",
    },
    {
        id: "usal_p_05",
        language: "es",
        orthography: "viva Europa",
        broad: "bibaeuɾopa",
        narrow: "bíβa‿eu̯ɾópa",
        focusIds: ["p_β", "v_u", "p_ɾ"],
        category: "phonosyntax",
        hint: "Tres vocales en contacto donde sí es posible la sinalefa.",
        usalNote: "Sinalefa posible con arco inferior (‿) porque no hay una vocal más cerrada atrapada entre dos más abiertas.",
        sourceDoc: "Normas complementarias · §4d",
    },
    {
        id: "usal_p_06",
        language: "es",
        orthography: "Bilbao antiguo",
        broad: "bilbaoantigwo",
        narrow: "bilβáo antíɣwo",
        focusIds: ["p_β", "p_ɣ", "p_w"],
        category: "phonosyntax",
        hint: "¿Es posible la sinalefa entre o y a tras a?",
        usalNote: "No hay sinalefa en «Bilbao antiguo» porque la vocal más cerrada queda entre dos más abiertas.",
        sourceDoc: "Normas complementarias · §4d",
    },
];

/**
 * Curated contrastive pairs following the Universidad de Salamanca convention.
 * Explicitly labeled as allophonic/contextual contrasts where drawn from rule tables.
 */
export const MINIMAL_PAIRS_BANK: MinimalPairEntry[] = [
    {
        id: "mp_b_beta",
        language: "es",
        wordA: "#bueno",
        ipaA: "bwéno",
        wordB: "lobo",
        ipaB: "lóβo",
        contrastItemIds: ["b", "β"],
        contrastLabels: ["[b]", "[β]"],
        category: "Oclusiva vs. aproximante",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[b] oclusiva tras pausa o nasal; [β] aproximante en el resto de los casos (en AFI [β] es fricativa)." },
    },
    {
        id: "mp_d_eth",
        language: "es",
        wordA: "mundo",
        ipaA: "mún̪do",
        wordB: "escudo",
        ipaB: "eskúðo",
        contrastItemIds: ["d", "ð"],
        contrastLabels: ["[d]", "[ð]"],
        category: "Oclusiva vs. aproximante",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[d] oclusiva tras pausa, n o l; [ð] dentointerdental aproximante en el resto de contextos." },
    },
    {
        id: "mp_g_gamma",
        language: "es",
        wordA: "tengo",
        ipaA: "téŋgo",
        wordB: "algo",
        ipaB: "álɣo",
        contrastItemIds: ["g", "ɣ"],
        contrastLabels: ["[g]", "[ɣ]"],
        category: "Oclusiva vs. aproximante",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[g] oclusiva velar tras pausa o n; [ɣ] aproximante velar en los demás casos." },
    },
    {
        id: "mp_dj_j",
        language: "es",
        wordA: "un yunque",
        ipaA: "únʲ d͡ʒúŋke",
        wordB: "mi yerno",
        ipaB: "mi jérno",
        contrastItemIds: ["d͡ʒ", "j"],
        contrastLabels: ["[d͡ʒ]", "[j]"],
        category: "Africada vs. aproximante",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[d͡ʒ] africada prepalatal tras #, n o l; [j] aproximante palatal en el resto de contextos." },
    },
    {
        id: "mp_tap_trill",
        language: "es",
        wordA: "toro",
        ipaA: "tóɾo",
        wordB: "ratón",
        ipaB: "ratón",
        contrastItemIds: ["ɾ", "r"],
        contrastLabels: ["[ɾ]", "[r]"],
        category: "Vibrantes",
        isAllophonicContrast: false,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[ɾ] vibrante simple no inicial ni tras n, l, s; [r] múltiple en inicial, rr o tras n, l, s." },
    },
    {
        id: "mp_s_z",
        language: "es",
        wordA: "sello",
        ipaA: "séʎo",
        wordB: "isla",
        ipaB: "ízla",
        contrastItemIds: ["s", "z"],
        contrastLabels: ["[s]", "[z]"],
        category: "Sorda vs. sonora",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "s ante vocal o sorda → [s]; s ante consonante sonora → [z] alveolar fricativa sonora." },
    },
    {
        id: "mp_sd_zd",
        language: "es",
        wordA: "pasta",
        ipaA: "pás̪ta",
        wordB: "desdén",
        ipaB: "dez̪ðén",
        contrastItemIds: ["s̪", "z̪"],
        contrastLabels: ["[s̪]", "[z̪]"],
        category: "Dentalización de s",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "s + ce/ci/z/t → [s̪] dental sorda; s + d → [z̪] dental sonorizada." },
    },
    {
        id: "mp_th_thv",
        language: "es",
        wordA: "cinco",
        ipaA: "θíŋko",
        wordB: "juzgar",
        ipaB: "xuθ̬ɣáɾ",
        contrastItemIds: ["θ", "θ̬"],
        contrastLabels: ["[θ]", "[θ̬]"],
        category: "Sorda vs. sonora",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "ce/ci/z → [θ] sorda; z + sonora → [θ̬] sonorizada (en AFI sería [ð])." },
    },
    {
        id: "mp_n_ni",
        language: "es",
        wordA: "onza",
        ipaA: "õṇθa",
        wordB: "andar",
        ipaB: "ãn̪dáɾ",
        contrastItemIds: ["ṇ", "n̪"],
        contrastLabels: ["[ṇ]", "[n̪]"],
        category: "Asimilación de n",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[ṇ] interdental (punto suscrito USAL) ante z/ce/ci; [n̪] dental (puente dental) ante t/d." },
    },
    {
        id: "mp_n_np_ng",
        language: "es",
        wordA: "concha",
        ipaA: "kónʲt͡ʃa",
        wordB: "conga",
        ipaB: "kóŋga",
        contrastItemIds: ["nʲ", "ŋ"],
        contrastLabels: ["[nʲ]", "[ŋ]"],
        category: "Asimilación de n",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[nʲ] prepalatal ante ch/ll/y/ñ; [ŋ] velar ante consonante velar." },
    },
    {
        id: "mp_l_li_ld",
        language: "es",
        wordA: "alzar",
        ipaA: "aḷθáɾ",
        wordB: "alto",
        ipaB: "ál̪to",
        contrastItemIds: ["ḷ", "l̪"],
        contrastLabels: ["[ḷ]", "[l̪]"],
        category: "Asimilación de l",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[ḷ] interdental (punto suscrito) ante z/ce/ci; [l̪] dental (puente) ante t/d." },
    },
    {
        id: "mp_t_ti",
        language: "es",
        wordA: "tarde",
        ipaA: "táɾðe",
        wordB: "azteca",
        ipaB: "aṭtéka",
        contrastItemIds: ["t", "ṭ"],
        contrastLabels: ["[t]", "[ṭ]"],
        category: "Oclusivas sordas",
        isAllophonicContrast: true,
        sourceDoc: "Consonantes · Grafías",
        featureNote: { es: "[t] dental estándar; [ṭ] interdental oclusiva sorda en la secuencia z + t." },
    },
    {
        id: "mp_e_open",
        language: "es",
        wordA: "peso",
        ipaA: "péso",
        wordB: "teja",
        ipaB: "tɛ́xa",
        contrastItemIds: ["e", "ɛ"],
        contrastLabels: ["[e]", "[ɛ]"],
        category: "Vocales",
        isAllophonicContrast: true,
        sourceDoc: "Fonos vocálicos",
        featureNote: { es: "/e/ → [ɛ] abierta cuando sigue [r] múltiple o [x]; [e] en el resto de contextos." },
    },
    {
        id: "mp_a_pal_vel",
        language: "es",
        wordA: "aire",
        ipaA: "a̟i̯ɾe",
        wordB: "baúl",
        ipaB: "ba̠úl",
        contrastItemIds: ["a̟", "a̠"],
        contrastLabels: ["[a̟]", "[a̠]"],
        category: "Vocales",
        isAllophonicContrast: true,
        sourceDoc: "Fonos vocálicos",
        featureNote: { es: "[a̟] palatal ante vocal/semivocal palatal; [a̠] velar ante vocal/semivocal velar." },
    },
    {
        id: "mp_i_glide",
        language: "es",
        wordA: "cielo",
        ipaA: "θjélo",
        wordB: "caigo",
        ipaB: "ka̟i̯ɣo",
        contrastItemIds: ["j", "i̯"],
        contrastLabels: ["[j]", "[i̯]"],
        category: "Semiconsonante vs. semivocal",
        isAllophonicContrast: true,
        sourceDoc: "Fonos vocálicos",
        featureNote: { es: "[j] en principio de diptongo/triptongo (semiconsonante); [i̯] al final (semivocal)." },
    },
    {
        id: "mp_nasal_oral",
        language: "es",
        wordA: "antes",
        ipaA: "ãn̪tes",
        wordB: "anillo",
        ipaB: "aníʎo",
        contrastItemIds: ["ã", "a"],
        contrastLabels: ["[ã]", "[a]"],
        category: "Nasalización vocálica",
        isAllophonicContrast: true,
        sourceDoc: "Fonos vocálicos · Nasalización",
        featureNote: { es: "En «antes» la nasal es final de sílaba tras pausa → [ã]; en «anillo» no es implosiva → [a] oral." },
    },
];

/** Normalizes IPA input by stripping enclosing slashes/brackets, whitespace, and unifying NFD ordering. */
export function normalizeIPAInput(input: string, mode: TranscriptionMode = "broad"): string {
    let out = input
        .trim()
        .replace(/^[/[\]]+|[/[\]]+$/g, "")
        .replace(/\s+/g, "")
        .normalize("NFD")
        // Normalize common ASCII lookalikes for IPA typing convenience
        .replace(/:/g, "ː")
        .replace(/'/g, "ˈ")
        .replace(/,/g, "ˌ")
        // Accept standard IPA single-story g (U+0261) equivalently to ASCII g used in USAL notation
        .replace(/ɡ/g, "g");

    if (mode === "broad") {
        // Optional syllable breaks are ignored in broad comparison
        out = out.replace(/\./g, "");
    }
    return out;
}

/** Normalizes USAL transcription input (preserving stress accents, USAL diacritics, em-dash & undertie). */
export function normalizeUSALInput(input: string): string {
    return input
        .trim()
        .replace(/^[/[\]]+|[/[\]]+$/g, "")
        .replace(/\s+/g, "")
        // Accept hyphen/en-dash as resyllabification em-dash when surrounded by letters
        .replace(/[-–]/g, "—")
        .replace(/ɡ/g, "g")
        .normalize("NFD");
}

/** Evaluates a learner's IPA transcription symbol-by-symbol against the expected target. */
export function evaluateTranscription(
    expectedRaw: string,
    actualRaw: string,
    mode: TranscriptionMode = "broad"
): TranscriptionEvaluation {
    const normalizedExpected = normalizeIPAInput(expectedRaw, mode);
    const normalizedActual = normalizeIPAInput(actualRaw, mode);
    const expClusters = splitGraphemeClusters(normalizedExpected);
    const actClusters = splitGraphemeClusters(normalizedActual);

    const maxLen = Math.max(expClusters.length, actClusters.length);
    const tokens: TranscriptionDiffToken[] = [];
    let matches = 0;

    for (let i = 0; i < maxLen; i++) {
        const expected = expClusters[i];
        const actual = actClusters[i];
        if (expected !== undefined && actual !== undefined) {
            if (expected === actual) {
                tokens.push({ expected, actual, status: "match" });
                matches += 1;
            } else {
                tokens.push({ expected, actual, status: "mismatch" });
            }
        } else if (expected !== undefined) {
            tokens.push({ expected, status: "missing" });
        } else if (actual !== undefined) {
            tokens.push({ actual, status: "extra" });
        }
    }

    const accuracy = maxLen > 0 ? Math.round((matches / maxLen) * 100) : 100;
    return {
        exactMatch: normalizedExpected === normalizedActual,
        normalizedExpected,
        normalizedActual,
        accuracy,
        tokens,
    };
}

/** Evaluates a learner's USAL transcription, honoring accepted USAL variants. */
export function evaluateUSALTranscription(
    entry: TranscriptionEntry,
    actualRaw: string,
    mode: TranscriptionMode = "narrow"
): USALTranscriptionEvaluation {
    const primary = mode === "narrow" && entry.narrow ? entry.narrow : entry.broad;
    const candidates =
        mode === "narrow" && entry.acceptAlternatives?.length
            ? [primary, ...entry.acceptAlternatives]
            : [primary];

    const normalizedActual = mode === "narrow" ? normalizeUSALInput(actualRaw) : normalizeIPAInput(actualRaw, "broad");

    let best: USALTranscriptionEvaluation | null = null;
    candidates.forEach((cand, idx) => {
        const normalizedExpected = mode === "narrow" ? normalizeUSALInput(cand) : normalizeIPAInput(cand, "broad");
        const expClusters = splitGraphemeClusters(normalizedExpected);
        const actClusters = splitGraphemeClusters(normalizedActual);
        const maxLen = Math.max(expClusters.length, actClusters.length);
        const tokens: TranscriptionDiffToken[] = [];
        let matches = 0;

        for (let i = 0; i < maxLen; i++) {
            const expected = expClusters[i];
            const actual = actClusters[i];
            if (expected !== undefined && actual !== undefined) {
                if (expected === actual) {
                    tokens.push({ expected, actual, status: "match" });
                    matches += 1;
                } else {
                    tokens.push({ expected, actual, status: "mismatch" });
                }
            } else if (expected !== undefined) {
                tokens.push({ expected, status: "missing" });
            } else if (actual !== undefined) {
                tokens.push({ actual, status: "extra" });
            }
        }

        const accuracy = maxLen > 0 ? Math.round((matches / maxLen) * 100) : 100;
        const result: USALTranscriptionEvaluation = {
            exactMatch: normalizedExpected === normalizedActual,
            normalizedExpected,
            normalizedActual,
            accuracy,
            tokens,
            matchedTarget: cand,
            usedAlternative: idx > 0,
        };

        if (!best || (result.exactMatch && !best.exactMatch) || (!best.exactMatch && result.accuracy > best.accuracy)) {
            best = result;
        }
    });

    return best!;
}

/** Checks whether a learner picked the expected contrasting symbol pair. */
export function evaluateMinimalPairContrast(
    entry: MinimalPairEntry,
    selectedPair: [string, string]
): boolean {
    const exp = new Set(entry.contrastItemIds);
    return selectedPair.length === 2 && exp.has(selectedPair[0]) && exp.has(selectedPair[1]);
}
