import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    normalizeString,
    calculateDistance,
    calculateBearingArrow,
    isNeighbor,
    recordBanderadleResult,
    createDefaultBanderadleStats,
    combineBanderadleStats,
} from "./banderadle";

describe("banderadle logic", () => {
    it("normalizes accents, case, and whitespace", () => {
        assert.equal(normalizeString("  España  "), "espana");
        assert.equal(normalizeString("Côte d'Ivoire"), "cote d'ivoire");
    });

    it("calculates distance and bearing arrows accurately", () => {
        assert.equal(calculateDistance(40.4, -3.7, 40.4, -3.7), 0);
        const madridToParis = calculateDistance(40.4168, -3.7038, 48.8566, 2.3522);
        assert.ok(madridToParis > 1000 && madridToParis < 1100);
        assert.equal(calculateBearingArrow(40.4168, -3.7038, 48.8566, 2.3522), "↗");
        assert.equal(calculateBearingArrow(40.0, 0.0, 30.0, 0.0), "↓");
    });

    it("detects neighboring countries symmetrically", () => {
        const es = { id: "ES", nombre: "España", continente: "Europa", superficie: 505990, rutaBandera: "", fronteras: ["PT", "FR"], latitud: 40, longitud: -3 };
        const pt = { id: "PT", nombre: "Portugal", continente: "Europa", superficie: 92212, rutaBandera: "", fronteras: [], latitud: 39, longitud: -8 };
        const jp = { id: "JP", nombre: "Japón", continente: "Asia", superficie: 377975, rutaBandera: "", fronteras: [], latitud: 36, longitud: 138 };
        assert.equal(isNeighbor(es, pt), true);
        assert.equal(isNeighbor(pt, es), true);
        assert.equal(isNeighbor(es, jp), false);
    });

    it("records and combines stats across normal and easy modes", () => {
        let stats = createDefaultBanderadleStats();
        stats = recordBanderadleResult(stats, "normal", true, 4);
        stats = recordBanderadleResult(stats, "easy", true, 2);
        const combined = combineBanderadleStats(stats);
        assert.equal(combined.played, 2);
        assert.equal(combined.won, 2);
        assert.equal(combined.totalGuesses, 6);
        assert.equal(combined.guessesDistribution[3], 1);
        assert.equal(combined.guessesDistribution[1], 1);
    });

    it("falls back to Spanish country name when a translation is missing", async () => {
        const { getCountryDisplayName } = await import("./banderadle");
        const country = {
            id: "ES",
            nombre: "España",
            continente: "Europa",
            superficie: 505990,
            rutaBandera: "",
            fronteras: ["PT"],
            latitud: 40,
            longitud: -3,
            translations: {
                uk: "Іспанія",
                de: "Spanien",
            },
        };
        assert.equal(getCountryDisplayName(country, "de"), "Spanien");
        assert.equal(getCountryDisplayName(country, "en"), "España");
        assert.equal(getCountryDisplayName(country, "es"), "España");
    });
});
