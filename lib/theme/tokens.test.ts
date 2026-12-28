import test from "node:test";
import assert from "node:assert/strict";
import { getThemeConfig, material3ThemeStyles, pastelThemeStyles, type ThemeStyle } from "./tokens";
import { CAZAFONOS_NAV_GROUPS, findCazafonosGroup, isCazafonosPlayableMode } from "../games/cazafonos-nav";
import type { PastelTheme, ThemeMode } from "../../components/LanguageProvider";

function hexToRgb(hex: string): [number, number, number] {
    const clean = hex.replace("#", "");
    assert.equal(clean.length, 6, `Expected 6-digit hex, got ${hex}`);
    return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
    ];
}

function relativeLuminance(hex: string): number {
    const [r, g, b] = hexToRgb(hex).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function saturation(hex: string): number {
    const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max === min) return 0;
    const l = (max + min) / 2;
    return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

const ALL_THEMES: PastelTheme[] = [
    "pink", "blue", "yellow", "green", "violet", "orange", "mint", "coral", "lavender", "gray", "soviet",
];
const ALL_MODES: ThemeMode[] = ["light", "dark"];
const ALL_STYLES: ThemeStyle[] = ["material3", "pastel"];

test("all Material 3 themes pass WCAG AA contrast for core text and buttons", () => {
    for (const color of ALL_THEMES) {
        for (const mode of ALL_MODES) {
            const cfg = getThemeConfig(color, mode, "material3");
            assert.ok(contrastRatio(cfg.text, cfg.bg) >= 4.5, `${color}/${mode} text on bg contrast too low`);
            assert.ok(contrastRatio(cfg.text, cfg.card) >= 4.5, `${color}/${mode} text on card contrast too low`);
            assert.ok(contrastRatio(cfg.textMuted, cfg.card) >= 4.5, `${color}/${mode} textMuted on card contrast too low`);
            assert.ok(contrastRatio(cfg.btnText, cfg.accent) >= 4.5, `${color}/${mode} btnText on accent contrast too low`);
            assert.ok(contrastRatio(cfg.onAccentSoft, cfg.accentSoft) >= 4.5, `${color}/${mode} onAccentSoft on accentSoft contrast too low`);
        }
    }
});

test("Material 3 background surfaces remain neutral compared to saturated pastel themes", () => {
    for (const color of ["pink", "blue", "yellow", "green", "violet", "orange", "mint", "coral", "lavender"] as PastelTheme[]) {
        const m3Light = material3ThemeStyles[color].light;
        const pastelLight = pastelThemeStyles[color].light;
        assert.ok(
            saturation(m3Light.bg) < saturation(pastelLight.bg),
            `${color} M3 light bg should be more neutral than Pastel`
        );
    }
});

test("getThemeConfig returns distinct palettes for material3 vs pastel", () => {
    for (const style of ALL_STYLES) {
        const cfg = getThemeConfig("pink", "light", style);
        assert.ok(cfg.bg && cfg.card && cfg.accent);
    }
    assert.notEqual(
        getThemeConfig("pink", "light", "material3").bg,
        getThemeConfig("pink", "light", "pastel").bg
    );
});

test("Cazafonos nav groups include every mode exactly once", () => {
    const allIds = CAZAFONOS_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.id));
    const expected = ["classifier", "quiz", "builder", "diacritics", "review", "exam", "learning", "chart", "keyboard", "transcription"];
    assert.deepEqual([...allIds].sort(), [...expected].sort());
    assert.equal(findCazafonosGroup("classifier"), "practice");
    assert.equal(findCazafonosGroup("exam"), "study");
    assert.equal(findCazafonosGroup("chart"), "reference");
    assert.equal(findCazafonosGroup("learning"), "reference");
    assert.equal(isCazafonosPlayableMode("quiz"), true);
    assert.equal(isCazafonosPlayableMode("chart"), false);
    assert.equal(isCazafonosPlayableMode("learning"), false);
});
