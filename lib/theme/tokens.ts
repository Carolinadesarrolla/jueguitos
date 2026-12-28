import type { PastelTheme, ThemeMode } from "@/components/LanguageProvider";

export type ThemeStyle = "material3" | "pastel";

export interface ThemeConfig {
    bg: string;
    card: string;
    surfaceLow: string;
    surfaceMuted: string;
    surfaceHigh: string;
    text: string;
    textMuted: string;
    border: string;
    outline: string;
    keyBg: string;
    keyHover: string;
    accent: string;
    accentSoft: string;
    onAccentSoft: string;
    btnText: string;
    gold?: string;
    successBg: string;
    successBorder: string;
    successText: string;
    warningBg: string;
    warningBorder: string;
    warningText: string;
    dangerBg: string;
    dangerBorder: string;
    dangerText: string;
    infoBg: string;
    infoBorder: string;
    infoText: string;
    elevationCard: string;
}

const LIGHT_SEMANTIC = {
    successBg: "#E6F6EC",
    successBorder: "#7AC898",
    successText: "#14532D",
    warningBg: "#FEF6E0",
    warningBorder: "#E5BD59",
    warningText: "#6B4C00",
    dangerBg: "#FDECEC",
    dangerBorder: "#E69595",
    dangerText: "#8A1C1C",
    infoBg: "#EBF3FE",
    infoBorder: "#90B9EC",
    infoText: "#17427A",
};

const DARK_SEMANTIC = {
    successBg: "#132E1E",
    successBorder: "#2E7D4F",
    successText: "#A6F0C1",
    warningBg: "#33280E",
    warningBorder: "#9A7420",
    warningText: "#FCD980",
    dangerBg: "#381619",
    dangerBorder: "#9B3B43",
    dangerText: "#FCA5A5",
    infoBg: "#14263D",
    infoBorder: "#3464A1",
    infoText: "#A8CCF8",
};

const M3_LIGHT_SEMANTIC = {
    successBg: "#E3F4E8",
    successBorder: "#5BA874",
    successText: "#0E4F24",
    warningBg: "#FDF2D8",
    warningBorder: "#CCA035",
    warningText: "#5C4000",
    dangerBg: "#FCEAEA",
    dangerBorder: "#D96666",
    dangerText: "#8C1D18",
    infoBg: "#E7F0FD",
    infoBorder: "#6495DF",
    infoText: "#133C75",
};

const M3_DARK_SEMANTIC = {
    successBg: "#122E1C",
    successBorder: "#3E8B5A",
    successText: "#9FE8B8",
    warningBg: "#30240C",
    warningBorder: "#A67E1E",
    warningText: "#F7D37A",
    dangerBg: "#36181A",
    dangerBorder: "#B34B4F",
    dangerText: "#F7B5B2",
    infoBg: "#13253D",
    infoBorder: "#4574BA",
    infoText: "#ABC9F6",
};

/** Neutral Material 3 tonal surfaces (high contrast, < 3% saturation so accents pop) */
const M3_LIGHT_NEUTRALS = {
    bg: "#F6F7FA",
    card: "#FFFFFF",
    surfaceLow: "#F9FAFC",
    surfaceMuted: "#EEF0F4",
    surfaceHigh: "#E5E8EF",
    text: "#191C22",
    textMuted: "#4A4F5A",
    border: "#D8DCE5",
    outline: "#757A86",
    keyBg: "#EEF0F4",
    keyHover: "#E1E4EC",
    elevationCard: "0 1px 2px rgba(25, 28, 34, 0.05), 0 1px 3px rgba(25, 28, 34, 0.04)",
};

const M3_DARK_NEUTRALS = {
    bg: "#121418",
    card: "#1B1E24",
    surfaceLow: "#171A20",
    surfaceMuted: "#232730",
    surfaceHigh: "#2C313C",
    text: "#E5E8EF",
    textMuted: "#B0B6C4",
    border: "#343946",
    outline: "#8B91A0",
    keyBg: "#232730",
    keyHover: "#303644",
    elevationCard: "0 1px 3px rgba(0, 0, 0, 0.32), 0 1px 2px rgba(0, 0, 0, 0.24)",
};

const M3_SOVIET_LIGHT_NEUTRALS = {
    bg: "#F6F4F1",
    card: "#FFFFFF",
    surfaceLow: "#FAF8F6",
    surfaceMuted: "#ECE8E3",
    surfaceHigh: "#E2DCD5",
    text: "#1E1918",
    textMuted: "#544A47",
    border: "#D6CEC5",
    outline: "#7A706B",
    keyBg: "#EDE9E4",
    keyHover: "#DFD8D0",
    elevationCard: "0 1px 2px rgba(30, 25, 24, 0.06), 0 1px 3px rgba(30, 25, 24, 0.04)",
};

const M3_SOVIET_DARK_NEUTRALS = {
    bg: "#161313",
    card: "#201B1B",
    surfaceLow: "#1B1717",
    surfaceMuted: "#292322",
    surfaceHigh: "#332B2A",
    text: "#EFEAE6",
    textMuted: "#BEB3AC",
    border: "#413735",
    outline: "#93867F",
    keyBg: "#292322",
    keyHover: "#382F2E",
    elevationCard: "0 1px 3px rgba(0, 0, 0, 0.36), 0 1px 2px rgba(0, 0, 0, 0.26)",
};

type M3AccentPair = {
    accent: string;
    accentSoft: string;
    onAccentSoft: string;
    btnText: string;
    gold?: string;
};

const M3_ACCENTS: Record<PastelTheme, Record<ThemeMode, M3AccentPair>> = {
    pink: {
        light: { accent: "#C2186A", accentSoft: "#FCE4EF", onAccentSoft: "#7D0B42", btnText: "#FFFFFF" },
        dark: { accent: "#FF8FC0", accentSoft: "#541936", onAccentSoft: "#FFD9E8", btnText: "#2F081B" },
    },
    blue: {
        light: { accent: "#1A5EC4", accentSoft: "#E0ECFF", onAccentSoft: "#0C3980", btnText: "#FFFFFF" },
        dark: { accent: "#8CB8FF", accentSoft: "#16335E", onAccentSoft: "#D9E7FF", btnText: "#081C3B" },
    },
    yellow: {
        light: { accent: "#8A6500", accentSoft: "#FAEDBF", onAccentSoft: "#4D3700", btnText: "#FFFFFF" },
        dark: { accent: "#F2C94C", accentSoft: "#453408", onAccentSoft: "#FCEBB0", btnText: "#261B00" },
    },
    green: {
        light: { accent: "#1A733E", accentSoft: "#DCF3E3", onAccentSoft: "#0D4724", btnText: "#FFFFFF" },
        dark: { accent: "#6DD895", accentSoft: "#133D22", onAccentSoft: "#C5F5D6", btnText: "#072613" },
    },
    violet: {
        light: { accent: "#6B2FB5", accentSoft: "#EDE2FC", onAccentSoft: "#411775", btnText: "#FFFFFF" },
        dark: { accent: "#C8A0FF", accentSoft: "#361C5E", onAccentSoft: "#EBDDFF", btnText: "#210A42" },
    },
    orange: {
        light: { accent: "#B84D00", accentSoft: "#FDE7D7", onAccentSoft: "#6E2B00", btnText: "#FFFFFF" },
        dark: { accent: "#FFA86B", accentSoft: "#4A2308", onAccentSoft: "#FFE0C9", btnText: "#2B1200" },
    },
    mint: {
        light: { accent: "#0E745B", accentSoft: "#D5F2EA", onAccentSoft: "#054737", btnText: "#FFFFFF" },
        dark: { accent: "#5CE0BF", accentSoft: "#0D3D31", onAccentSoft: "#BEF7E9", btnText: "#03241B" },
    },
    coral: {
        light: { accent: "#C23B29", accentSoft: "#FDE2DD", onAccentSoft: "#7A1F13", btnText: "#FFFFFF" },
        dark: { accent: "#FF9282", accentSoft: "#4E1C16", onAccentSoft: "#FFDCD6", btnText: "#2D0A06" },
    },
    lavender: {
        light: { accent: "#8B2BA3", accentSoft: "#F4E0FA", onAccentSoft: "#581469", btnText: "#FFFFFF" },
        dark: { accent: "#E19AF5", accentSoft: "#42184F", onAccentSoft: "#F5D9FC", btnText: "#25082E" },
    },
    gray: {
        light: { accent: "#3F4756", accentSoft: "#E4E7ED", onAccentSoft: "#1E242E", btnText: "#FFFFFF" },
        dark: { accent: "#BDC4D4", accentSoft: "#2D3340", onAccentSoft: "#E4E7F0", btnText: "#151921" },
    },
    soviet: {
        light: { accent: "#A61C1C", accentSoft: "#FADDDD", onAccentSoft: "#691010", btnText: "#FFFFFF", gold: "#B8860B" },
        dark: { accent: "#F27D76", accentSoft: "#4C1917", onAccentSoft: "#FFDAD6", btnText: "#2E0806", gold: "#E4B944" },
    },
};

function makePastel(
    base: Omit<ThemeConfig, "surfaceLow" | "surfaceHigh" | "outline" | "onAccentSoft" | "elevationCard">
): ThemeConfig {
    return {
        ...base,
        surfaceLow: base.card,
        surfaceHigh: base.keyHover,
        outline: base.border,
        onAccentSoft: base.text,
        elevationCard: "none",
    };
}

export const pastelThemeStyles: Record<PastelTheme, Record<ThemeMode, ThemeConfig>> = {
    pink: {
        light: makePastel({
            bg: "#FFF2F6",
            card: "#FFFFFF",
            surfaceMuted: "#FCE5ED",
            text: "#431322",
            textMuted: "#7A4C5D",
            border: "#F0C3D2",
            keyBg: "#FCE3EC",
            keyHover: "#F7CAD9",
            accent: "#D94689",
            accentSoft: "rgba(217, 70, 137, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#231218",
            card: "#321C25",
            surfaceMuted: "#2B1720",
            text: "#FBEBF0",
            textMuted: "#C7A3B2",
            border: "#533240",
            keyBg: "#3E232E",
            keyHover: "#563241",
            accent: "#FF85B3",
            accentSoft: "rgba(255, 133, 179, 0.18)",
            btnText: "#231018",
            ...DARK_SEMANTIC,
        }),
    },
    blue: {
        light: makePastel({
            bg: "#ECF4FE",
            card: "#FFFFFF",
            surfaceMuted: "#DCEAFF",
            text: "#0B2440",
            textMuted: "#476582",
            border: "#B7D2F5",
            keyBg: "#DCEBFF",
            keyHover: "#C2DCFF",
            accent: "#256DD6",
            accentSoft: "rgba(37, 109, 214, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#0E1A28",
            card: "#16273B",
            surfaceMuted: "#122133",
            text: "#E8F2FF",
            textMuted: "#9AB4CE",
            border: "#2A4566",
            keyBg: "#1D324C",
            keyHover: "#2B4A6F",
            accent: "#6EA8FF",
            accentSoft: "rgba(110, 168, 255, 0.18)",
            btnText: "#0A1420",
            ...DARK_SEMANTIC,
        }),
    },
    yellow: {
        light: makePastel({
            bg: "#FDF9E7",
            card: "#FFFFFF",
            surfaceMuted: "#F6ECC6",
            text: "#3F3300",
            textMuted: "#79682B",
            border: "#E8D796",
            keyBg: "#F7EECC",
            keyHover: "#EFE09F",
            accent: "#C29A00",
            accentSoft: "rgba(194, 154, 0, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#1F1B0D",
            card: "#2E2915",
            surfaceMuted: "#262211",
            text: "#FBF6DF",
            textMuted: "#C7BC8E",
            border: "#4F4624",
            keyBg: "#39331B",
            keyHover: "#504726",
            accent: "#F4CE42",
            accentSoft: "rgba(244, 206, 66, 0.18)",
            btnText: "#1C180A",
            ...DARK_SEMANTIC,
        }),
    },
    green: {
        light: makePastel({
            bg: "#EDF7F0",
            card: "#FFFFFF",
            surfaceMuted: "#D9EFE0",
            text: "#0E3619",
            textMuted: "#476E51",
            border: "#B7DFC3",
            keyBg: "#DBEFE1",
            keyHover: "#C0E4CB",
            accent: "#247A42",
            accentSoft: "rgba(36, 122, 66, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#0F2014",
            card: "#193020",
            surfaceMuted: "#14281A",
            text: "#E8F7EC",
            textMuted: "#9EC6A9",
            border: "#2B5136",
            keyBg: "#213D29",
            keyHover: "#2F563A",
            accent: "#5ED185",
            accentSoft: "rgba(94, 209, 133, 0.18)",
            btnText: "#0A1A0F",
            ...DARK_SEMANTIC,
        }),
    },
    violet: {
        light: makePastel({
            bg: "#F4EFFC",
            card: "#FFFFFF",
            surfaceMuted: "#E7DCF8",
            text: "#2A124A",
            textMuted: "#654B87",
            border: "#D4C2EE",
            keyBg: "#E9DFFA",
            keyHover: "#D9C7F5",
            accent: "#7B34C9",
            accentSoft: "rgba(123, 52, 201, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#191026",
            card: "#261A38",
            surfaceMuted: "#201530",
            text: "#F3ECFD",
            textMuted: "#B9A3D4",
            border: "#442E63",
            keyBg: "#312147",
            keyHover: "#463066",
            accent: "#B888FF",
            accentSoft: "rgba(184, 136, 255, 0.18)",
            btnText: "#150B22",
            ...DARK_SEMANTIC,
        }),
    },
    orange: {
        light: makePastel({
            bg: "#FDF3EB",
            card: "#FFFFFF",
            surfaceMuted: "#F8E3D0",
            text: "#452309",
            textMuted: "#82522E",
            border: "#ECC8A8",
            keyBg: "#F8E4D2",
            keyHover: "#F2CFAF",
            accent: "#C9620A",
            accentSoft: "rgba(201, 98, 10, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#24170E",
            card: "#342215",
            surfaceMuted: "#2C1D12",
            text: "#FBF0E6",
            textMuted: "#CCAC91",
            border: "#573C27",
            keyBg: "#3F2B1C",
            keyHover: "#5A3D28",
            accent: "#FFA44D",
            accentSoft: "rgba(255, 164, 77, 0.18)",
            btnText: "#1F1208",
            ...DARK_SEMANTIC,
        }),
    },
    mint: {
        light: makePastel({
            bg: "#ECFAF3",
            card: "#FFFFFF",
            surfaceMuted: "#D6F2E4",
            text: "#093B25",
            textMuted: "#397057",
            border: "#B0DFC8",
            keyBg: "#D7F3E6",
            keyHover: "#BBE7D2",
            accent: "#1C8256",
            accentSoft: "rgba(28, 130, 86, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#0D1F18",
            card: "#162E24",
            surfaceMuted: "#12261E",
            text: "#E8FAF1",
            textMuted: "#98C8B4",
            border: "#254E3E",
            keyBg: "#1D3B2F",
            keyHover: "#2A5443",
            accent: "#47E3A4",
            accentSoft: "rgba(71, 227, 164, 0.18)",
            btnText: "#091A13",
            ...DARK_SEMANTIC,
        }),
    },
    coral: {
        light: makePastel({
            bg: "#FDF2F0",
            card: "#FFFFFF",
            surfaceMuted: "#F9E0DC",
            text: "#451A17",
            textMuted: "#844B47",
            border: "#EDC0BA",
            keyBg: "#F9E2DE",
            keyHover: "#F2C7C0",
            accent: "#D14E38",
            accentSoft: "rgba(209, 78, 56, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#241413",
            card: "#341F1D",
            surfaceMuted: "#2C1A18",
            text: "#FBECE9",
            textMuted: "#CEA09B",
            border: "#573430",
            keyBg: "#402623",
            keyHover: "#5A3632",
            accent: "#FF8474",
            accentSoft: "rgba(255, 132, 116, 0.18)",
            btnText: "#200D0B",
            ...DARK_SEMANTIC,
        }),
    },
    lavender: {
        light: makePastel({
            bg: "#F8F2FC",
            card: "#FFFFFF",
            surfaceMuted: "#EDE0F6",
            text: "#311547",
            textMuted: "#6C4E85",
            border: "#DAC4EC",
            keyBg: "#EEE1F8",
            keyHover: "#E0C9F2",
            accent: "#9C3DB8",
            accentSoft: "rgba(156, 61, 184, 0.14)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#1B1124",
            card: "#291B36",
            surfaceMuted: "#22162E",
            text: "#F6EFFB",
            textMuted: "#C2ABD4",
            border: "#48305E",
            keyBg: "#342244",
            keyHover: "#4B3162",
            accent: "#DC8BF5",
            accentSoft: "rgba(220, 139, 245, 0.18)",
            btnText: "#170B20",
            ...DARK_SEMANTIC,
        }),
    },
    gray: {
        light: makePastel({
            bg: "#F4F5F7",
            card: "#FFFFFF",
            surfaceMuted: "#E7E9ED",
            text: "#1F2329",
            textMuted: "#5A6270",
            border: "#D5DAE0",
            keyBg: "#E9ECF0",
            keyHover: "#D7DCE3",
            accent: "#4B5563",
            accentSoft: "rgba(75, 85, 99, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#16181C",
            card: "#22252B",
            surfaceMuted: "#1C1F24",
            text: "#F2F4F7",
            textMuted: "#A6AFBD",
            border: "#383E47",
            keyBg: "#2C3038",
            keyHover: "#3C424D",
            accent: "#A8B1BF",
            accentSoft: "rgba(168, 177, 191, 0.18)",
            btnText: "#16181C",
            ...DARK_SEMANTIC,
        }),
    },
    soviet: {
        light: makePastel({
            bg: "#F6EFE4",
            card: "#FFFDF9",
            surfaceMuted: "#ECE0CE",
            text: "#241313",
            textMuted: "#6B4C44",
            border: "#D4BEA2",
            keyBg: "#EFE3D0",
            keyHover: "#E3CDAE",
            accent: "#A61C1C",
            accentSoft: "rgba(166, 28, 28, 0.12)",
            btnText: "#FFF8EB",
            gold: "#C89512",
            ...LIGHT_SEMANTIC,
        }),
        dark: makePastel({
            bg: "#191111",
            card: "#251919",
            surfaceMuted: "#1F1414",
            text: "#F5ECE0",
            textMuted: "#C8AE9B",
            border: "#53322E",
            keyBg: "#312120",
            keyHover: "#452C2A",
            accent: "#CC2B25",
            accentSoft: "rgba(204, 43, 37, 0.20)",
            btnText: "#FFF8EB",
            gold: "#E4B944",
            ...DARK_SEMANTIC,
        }),
    },
};

function buildM3Theme(color: PastelTheme, mode: ThemeMode): ThemeConfig {
    const isSoviet = color === "soviet";
    const neutrals =
        mode === "light"
            ? isSoviet
                ? M3_SOVIET_LIGHT_NEUTRALS
                : M3_LIGHT_NEUTRALS
            : isSoviet
                ? M3_SOVIET_DARK_NEUTRALS
                : M3_DARK_NEUTRALS;
    const semantic = mode === "light" ? M3_LIGHT_SEMANTIC : M3_DARK_SEMANTIC;
    return {
        ...neutrals,
        ...M3_ACCENTS[color][mode],
        ...semantic,
    };
}

export const material3ThemeStyles: Record<PastelTheme, Record<ThemeMode, ThemeConfig>> = {
    pink: { light: buildM3Theme("pink", "light"), dark: buildM3Theme("pink", "dark") },
    blue: { light: buildM3Theme("blue", "light"), dark: buildM3Theme("blue", "dark") },
    yellow: { light: buildM3Theme("yellow", "light"), dark: buildM3Theme("yellow", "dark") },
    green: { light: buildM3Theme("green", "light"), dark: buildM3Theme("green", "dark") },
    violet: { light: buildM3Theme("violet", "light"), dark: buildM3Theme("violet", "dark") },
    orange: { light: buildM3Theme("orange", "light"), dark: buildM3Theme("orange", "dark") },
    mint: { light: buildM3Theme("mint", "light"), dark: buildM3Theme("mint", "dark") },
    coral: { light: buildM3Theme("coral", "light"), dark: buildM3Theme("coral", "dark") },
    lavender: { light: buildM3Theme("lavender", "light"), dark: buildM3Theme("lavender", "dark") },
    gray: { light: buildM3Theme("gray", "light"), dark: buildM3Theme("gray", "dark") },
    soviet: { light: buildM3Theme("soviet", "light"), dark: buildM3Theme("soviet", "dark") },
};

/** Backwards-compatible alias for pastel swatches */
export const themeStyles = pastelThemeStyles;

export function getThemeConfig(
    color: PastelTheme,
    mode: ThemeMode,
    style: ThemeStyle
): ThemeConfig {
    const map = style === "material3" ? material3ThemeStyles : pastelThemeStyles;
    return map[color]?.[mode] ?? map.pink.light;
}

/** Distinct expressive icon tints per game on the portal in Material 3 mode */
const GAME_ICON_ACCENTS: Record<string, { light: { bg: string; fg: string }; dark: { bg: string; fg: string } }> = {
    hexle: {
        light: { bg: "#FCE4EF", fg: "#B01760" },
        dark: { bg: "#4D1933", fg: "#FF9BC6" },
    },
    banderadle: {
        light: { bg: "#DCF3EE", fg: "#0D6B5A" },
        dark: { bg: "#103B33", fg: "#6CE0C8" },
    },
    sudoku: {
        light: { bg: "#E3E7FD", fg: "#3347B0" },
        dark: { bg: "#1E2759", fg: "#9FB0FF" },
    },
    cazafonos: {
        light: { bg: "#EDE2FC", fg: "#6B2FB5" },
        dark: { bg: "#341B59", fg: "#CBA6FF" },
    },
    ruso: {
        light: { bg: "#E0ECFF", fg: "#1A5EC4" },
        dark: { bg: "#16335E", fg: "#8CB8FF" },
    },
    arabe: {
        light: { bg: "#FEF0D2", fg: "#8C5800" },
        dark: { bg: "#422E09", fg: "#F5C45D" },
    },
    lava: {
        light: { bg: "#FDE3DC", fg: "#B83B1D" },
        dark: { bg: "#4C1D13", fg: "#FF9B82" },
    },
};

export function getPortalGameIconColors(
    gameId: string,
    mode: ThemeMode,
    style: ThemeStyle,
    fallback: ThemeConfig
): { bg: string; fg: string } {
    if (style === "pastel") {
        return { bg: fallback.accentSoft, fg: fallback.accent };
    }
    const entry = GAME_ICON_ACCENTS[gameId];
    if (!entry) {
        return { bg: fallback.accentSoft, fg: fallback.onAccentSoft };
    }
    return entry[mode];
}
