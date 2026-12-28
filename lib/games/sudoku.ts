export type SudokuDifficulty = "facil" | "medio" | "dificil" | "experto" | "maestro" | "extremo";

export const SUDOKU_DIFFICULTY_KEYS: SudokuDifficulty[] = [
    "facil",
    "medio",
    "dificil",
    "experto",
    "maestro",
    "extremo",
];

export const SUDOKU_PRESETS: Record<
    SudokuDifficulty,
    {
        clues: number;
        nameKey: "difficultyEasy" | "difficultyMedium" | "difficultyHard" | "difficultyExpert" | "difficultyMaster" | "difficultyExtreme";
    }
> = {
    facil: { clues: 38, nameKey: "difficultyEasy" },
    medio: { clues: 32, nameKey: "difficultyMedium" },
    dificil: { clues: 27, nameKey: "difficultyHard" },
    experto: { clues: 23, nameKey: "difficultyExpert" },
    maestro: { clues: 19, nameKey: "difficultyMaster" },
    extremo: { clues: 17, nameKey: "difficultyExtreme" },
};

export interface SudokuDifficultyStats {
    played: number;
    won: number;
    currentStreak: number;
    maxStreak: number;
    bestTime: number | null;
    totalTime: number;
}

export type SudokuStats = Record<SudokuDifficulty, SudokuDifficultyStats>;

export function createDefaultSudokuDifficultyStats(): SudokuDifficultyStats {
    return {
        played: 0,
        won: 0,
        currentStreak: 0,
        maxStreak: 0,
        bestTime: null,
        totalTime: 0,
    };
}

export function createDefaultSudokuStats(): SudokuStats {
    return {
        facil: createDefaultSudokuDifficultyStats(),
        medio: createDefaultSudokuDifficultyStats(),
        dificil: createDefaultSudokuDifficultyStats(),
        experto: createDefaultSudokuDifficultyStats(),
        maestro: createDefaultSudokuDifficultyStats(),
        extremo: createDefaultSudokuDifficultyStats(),
    };
}

export function normalizeSudokuStats(raw: unknown): SudokuStats {
    const def = createDefaultSudokuStats();
    if (!raw || typeof raw !== "object") return def;
    const obj = raw as Partial<Record<SudokuDifficulty, Partial<SudokuDifficultyStats>>>;
    for (const key of SUDOKU_DIFFICULTY_KEYS) {
        const s = obj[key];
        if (!s || typeof s !== "object") continue;
        def[key] = {
            played: typeof s.played === "number" ? s.played : 0,
            won: typeof s.won === "number" ? s.won : 0,
            currentStreak: typeof s.currentStreak === "number" ? s.currentStreak : 0,
            maxStreak: typeof s.maxStreak === "number" ? s.maxStreak : 0,
            bestTime: typeof s.bestTime === "number" ? s.bestTime : null,
            totalTime: typeof s.totalTime === "number" ? s.totalTime : 0,
        };
    }
    return def;
}

export function isValidPlacement(grid: number[][], row: number, col: number, num: number): boolean {
    for (let x = 0; x < 9; x++) {
        if (grid[row][x] === num) return false;
        if (grid[x][col] === num) return false;
    }
    const startRow = row - (row % 3);
    const startCol = col - (col % 3);
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (grid[i + startRow][j + startCol] === num) return false;
        }
    }
    return true;
}

export function solveSudokuRandom(grid: number[][], rng: () => number = Math.random): boolean {
    const emptyCells: { r: number; c: number }[] = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === 0) emptyCells.push({ r, c });
        }
    }

    const solve = (index: number): boolean => {
        if (index === emptyCells.length) return true;
        const { r, c } = emptyCells[index];
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
        for (const num of numbers) {
            if (isValidPlacement(grid, r, c, num)) {
                grid[r][c] = num;
                if (solve(index + 1)) return true;
                grid[r][c] = 0;
            }
        }
        return false;
    };

    return solve(0);
}

export function countSolutions(grid: number[][], limit = 2): number {
    let count = 0;
    const emptyCells: { r: number; c: number }[] = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === 0) emptyCells.push({ r, c });
        }
    }

    const check = (index: number): boolean => {
        if (index === emptyCells.length) {
            count++;
            return count >= limit;
        }
        const { r, c } = emptyCells[index];
        for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(grid, r, c, num)) {
                grid[r][c] = num;
                if (check(index + 1)) {
                    grid[r][c] = 0;
                    return true;
                }
                grid[r][c] = 0;
            }
        }
        return false;
    };

    check(0);
    return count;
}

export function generateSudokuBoard(targetClues: number): { solution: number[][]; puzzle: number[][] } {
    let bestPuzzle: number[][] = [];
    let bestCluesCount = 81;
    let finalSolution: number[][] = [];

    for (let attempt = 0; attempt < 3; attempt++) {
        const solution: number[][] = Array.from({ length: 9 }, () => Array(9).fill(0));
        solveSudokuRandom(solution);

        const puzzle: number[][] = solution.map((row) => [...row]);
        const positions: { r: number; c: number }[] = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) positions.push({ r, c });
        }
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }

        let cluesCount = 81;
        for (const pos of positions) {
            if (cluesCount <= targetClues) break;
            const backup = puzzle[pos.r][pos.c];
            puzzle[pos.r][pos.c] = 0;
            cluesCount--;

            if (countSolutions(puzzle.map((row) => [...row]), 2) !== 1) {
                puzzle[pos.r][pos.c] = backup;
                cluesCount++;
            }
        }

        if (cluesCount < bestCluesCount) {
            bestCluesCount = cluesCount;
            bestPuzzle = puzzle;
            finalSolution = solution;
        }
        if (cluesCount <= targetClues) break;
    }

    return { solution: finalSolution, puzzle: bestPuzzle };
}

export function isBoardSolved(current: number[][], solution: number[][]): boolean {
    if (current.length !== 9 || solution.length !== 9) return false;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (current[r][c] === 0 || current[r][c] !== solution[r][c]) {
                return false;
            }
        }
    }
    return true;
}

export function computeConflictSet(grid: number[][]): Set<string> {
    const conflicts = new Set<string>();
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const val = grid[r][c];
            if (val === 0) continue;
            for (let x = 0; x < 9; x++) {
                if (x !== c && grid[r][x] === val) {
                    conflicts.add(`${r}-${c}`);
                    conflicts.add(`${r}-${x}`);
                }
                if (x !== r && grid[x][c] === val) {
                    conflicts.add(`${r}-${c}`);
                    conflicts.add(`${x}-${c}`);
                }
            }
            const sr = r - (r % 3);
            const sc = c - (c % 3);
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const br = sr + i;
                    const bc = sc + j;
                    if ((br !== r || bc !== c) && grid[br][bc] === val) {
                        conflicts.add(`${r}-${c}`);
                        conflicts.add(`${br}-${bc}`);
                    }
                }
            }
        }
    }
    return conflicts;
}

export function formatTime(seconds: number): string {
    const safe = Math.max(0, Math.floor(seconds));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function recordSudokuWin(
    stats: SudokuStats,
    difficulty: SudokuDifficulty,
    elapsedSeconds: number
): SudokuStats {
    const prev = stats[difficulty];
    const currentStreak = prev.currentStreak + 1;
    const bestTime = prev.bestTime === null ? elapsedSeconds : Math.min(prev.bestTime, elapsedSeconds);
    return {
        ...stats,
        [difficulty]: {
            played: prev.played + 1,
            won: prev.won + 1,
            currentStreak,
            maxStreak: Math.max(prev.maxStreak, currentStreak),
            bestTime,
            totalTime: prev.totalTime + elapsedSeconds,
        },
    };
}
