import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    isValidPlacement,
    solveSudokuRandom,
    generateSudokuBoard,
    isBoardSolved,
    computeConflictSet,
    formatTime,
    createDefaultSudokuStats,
    recordSudokuWin,
} from "./sudoku";

describe("sudoku engine", () => {
    it("generates a valid uniquely solvable board and verifies win state", () => {
        const { solution, puzzle } = generateSudokuBoard(38);
        assert.equal(solution.length, 9);
        assert.equal(puzzle.length, 9);
        assert.equal(isBoardSolved(solution, solution), true);
        assert.equal(isBoardSolved(puzzle, solution), false);
        assert.equal(computeConflictSet(solution).size, 0);
    });

    it("detects row, column, and box conflicts", () => {
        const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
        grid[0][0] = 5;
        grid[0][4] = 5; // row conflict
        grid[1][1] = 5; // box conflict with (0,0)
        const conflicts = computeConflictSet(grid);
        assert.ok(conflicts.has("0-0"));
        assert.ok(conflicts.has("0-4"));
        assert.ok(conflicts.has("1-1"));
        assert.equal(isValidPlacement(grid, 0, 8, 5), false);
        assert.equal(isValidPlacement(grid, 8, 8, 5), true);
    });

    it("solves an empty grid and formats times", () => {
        const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
        assert.equal(solveSudokuRandom(grid), true);
        assert.equal(computeConflictSet(grid).size, 0);
        assert.equal(formatTime(0), "00:00");
        assert.equal(formatTime(125), "02:05");
    });

    it("records wins and keeps best time", () => {
        let stats = createDefaultSudokuStats();
        stats = recordSudokuWin(stats, "facil", 180);
        stats = recordSudokuWin(stats, "facil", 120);
        stats = recordSudokuWin(stats, "facil", 200);
        assert.equal(stats.facil.won, 3);
        assert.equal(stats.facil.bestTime, 120);
        assert.equal(stats.facil.currentStreak, 3);
    });
});
