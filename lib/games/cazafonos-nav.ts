import type { GameLanguage } from "@/components/LanguageProvider";

export type CazafonosCoreMode = "classifier" | "quiz" | "builder" | "diacritics" | "chart";
export type CazafonosMode = CazafonosCoreMode | "review" | "exam" | "keyboard" | "transcription" | "learning";
export type CazafonosNavGroupId = "practice" | "study" | "reference";

export interface CazafonosNavItemDef {
    id: CazafonosMode;
    group: CazafonosNavGroupId;
    isPlayable: boolean;
}

export interface CazafonosNavGroupDef {
    id: CazafonosNavGroupId;
    items: CazafonosNavItemDef[];
}

export const CAZAFONOS_NAV_GROUPS: CazafonosNavGroupDef[] = [
    {
        id: "practice",
        items: [
            { id: "classifier", group: "practice", isPlayable: true },
            { id: "quiz", group: "practice", isPlayable: true },
            { id: "builder", group: "practice", isPlayable: true },
            { id: "diacritics", group: "practice", isPlayable: true },
        ],
    },
    {
        id: "study",
        items: [
            { id: "review", group: "study", isPlayable: false },
            { id: "exam", group: "study", isPlayable: false },
        ],
    },
    {
        id: "reference",
        items: [
            { id: "learning", group: "reference", isPlayable: false },
            { id: "transcription", group: "reference", isPlayable: false },
            { id: "chart", group: "reference", isPlayable: false },
            { id: "keyboard", group: "reference", isPlayable: false },
        ],
    },
];

export const CAZAFONOS_GROUP_LABELS: Record<GameLanguage, Record<CazafonosNavGroupId, string>> = {
    es: { practice: "Práctica", study: "Evaluación", reference: "Referencia" },
    de: { practice: "Training", study: "Prüfung", reference: "Referenz" },
    pl: { practice: "Praktyka", study: "Testy", reference: "Odniesienie" },
    ru: { practice: "Практика", study: "Проверка", reference: "Справочник" },
    pt: { practice: "Prática", study: "Avaliação", reference: "Referência" },
    uk: { practice: "Практика", study: "Перевірка", reference: "Довідник" },
    en: { practice: "Practice", study: "Assessment", reference: "Reference" },
};

export const CAZAFONOS_NAV_UI: Record<
    GameLanguage,
    {
        modesLabel: string;
        configLabel: string;
        stepCategory: string;
        stepFeatures: string;
        attemptsLabel: string;
    }
> = {
    es: {
        modesLabel: "Modos",
        configLabel: "Configuración",
        stepCategory: "1. Tipo de símbolo",
        stepFeatures: "2. Rasgos articulatorios",
        attemptsLabel: "Intentos",
    },
    de: {
        modesLabel: "Modi",
        configLabel: "Einstellungen",
        stepCategory: "1. Symboltyp",
        stepFeatures: "2. Artikulationsmerkmale",
        attemptsLabel: "Versuche",
    },
    pl: {
        modesLabel: "Tryby",
        configLabel: "Ustawienia",
        stepCategory: "1. Typ symbolu",
        stepFeatures: "2. Cechy artykulacyjne",
        attemptsLabel: "Próby",
    },
    ru: {
        modesLabel: "Режимы",
        configLabel: "Настройки",
        stepCategory: "1. Тип символа",
        stepFeatures: "2. Артикуляционные признаки",
        attemptsLabel: "Попытки",
    },
    pt: {
        modesLabel: "Modos",
        configLabel: "Configuração",
        stepCategory: "1. Tipo de símbolo",
        stepFeatures: "2. Traços articulatórios",
        attemptsLabel: "Tentativas",
    },
    uk: {
        modesLabel: "Режими",
        configLabel: "Налаштування",
        stepCategory: "1. Тип символу",
        stepFeatures: "2. Артикуляційні ознаки",
        attemptsLabel: "Спроби",
    },
    en: {
        modesLabel: "Modes",
        configLabel: "Round settings",
        stepCategory: "1. Symbol type",
        stepFeatures: "2. Articulatory features",
        attemptsLabel: "Attempts",
    },
};

export function findCazafonosGroup(mode: CazafonosMode): CazafonosNavGroupId {
    for (const group of CAZAFONOS_NAV_GROUPS) {
        if (group.items.some((item) => item.id === mode)) {
            return group.id;
        }
    }
    return "practice";
}

export function isCazafonosPlayableMode(mode: CazafonosMode): mode is "classifier" | "quiz" | "builder" | "diacritics" {
    return mode === "classifier" || mode === "quiz" || mode === "builder" || mode === "diacritics";
}
