const BOARD_SIZE = 10;
const ALL_DIRECTIONS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

function inBounds(row, col) {
    return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function cloneGrid(grid) {
    return grid.map(row => row.map(cell => (cell ? { player: cell.player, isKing: cell.isKing } : null)));
}

function getDirections(player, isKing) {
    if (isKing) return ALL_DIRECTIONS;
    const forward = player === 1 ? -1 : 1;
    return [[forward, -1], [forward, 1]];
}

function isPromotionRow(player, row) {
    return player === 1 ? row === 0 : row === BOARD_SIZE - 1;
}

// Toutes les séquences de prises possibles pour le pion situé en (startRow, startCol).
// Chaque séquence est un tableau d'étapes { fromRow, fromCol, toRow, toCol, capture, promotes }.
function getCaptureSequences(grid, startRow, startCol) {
    const startPiece = grid[startRow][startCol];
    if (!startPiece) return [];

    const player = startPiece.player;
    const sequences = [];

    function explore(currentGrid, row, col, isKing, steps) {
        let extended = false;

        for (const [dr, dc] of getDirections(player, isKing)) {
            const enemyRow = row + dr;
            const enemyCol = col + dc;
            const landingRow = row + dr * 2;
            const landingCol = col + dc * 2;

            if (!inBounds(landingRow, landingCol)) continue;

            const enemy = currentGrid[enemyRow][enemyCol];
            if (!enemy || enemy.player === player) continue;
            if (currentGrid[landingRow][landingCol] !== null) continue;

            extended = true;
            // Un pion qui atteint la dernière rangée pendant une prise devient dame et continue en dame.
            const promotes = !isKing && isPromotionRow(player, landingRow);
            const nextIsKing = isKing || promotes;

            const nextGrid = cloneGrid(currentGrid);
            nextGrid[row][col] = null;
            nextGrid[enemyRow][enemyCol] = null;
            nextGrid[landingRow][landingCol] = { player: player, isKing: nextIsKing };

            const step = {
                fromRow: row,
                fromCol: col,
                toRow: landingRow,
                toCol: landingCol,
                capture: { row: enemyRow, col: enemyCol },
                promotes: promotes
            };

            explore(nextGrid, landingRow, landingCol, nextIsKing, steps.concat(step));
        }

        if (!extended && steps.length > 0) {
            sequences.push(steps);
        }
    }

    explore(grid, startRow, startCol, startPiece.isKing, []);
    return sequences;
}

function getSimpleMoves(grid, row, col) {
    const piece = grid[row][col];
    if (!piece) return [];

    const moves = [];
    for (const [dr, dc] of getDirections(piece.player, piece.isKing)) {
        const toRow = row + dr;
        const toCol = col + dc;
        if (inBounds(toRow, toCol) && grid[toRow][toCol] === null) {
            moves.push([{
                fromRow: row,
                fromCol: col,
                toRow: toRow,
                toCol: toCol,
                capture: null,
                promotes: !piece.isKing && isPromotionRow(piece.player, toRow)
            }]);
        }
    }
    return moves;
}

// Tous les coups légaux d'un joueur.
// Prise obligatoire : s'il existe au moins une prise, seules les prises sont renvoyées.
// Prise multiple : une prise n'est complète que lorsque le pion ne peut plus capturer.
function getLegalTurns(grid, player) {
    const captureTurns = [];
    const simpleTurns = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const piece = grid[row][col];
            if (!piece || piece.player !== player) continue;

            const captures = getCaptureSequences(grid, row, col);
            if (captures.length > 0) {
                for (const sequence of captures) captureTurns.push(sequence);
            } else {
                for (const move of getSimpleMoves(grid, row, col)) simpleTurns.push(move);
            }
        }
    }

    return captureTurns.length > 0 ? captureTurns : simpleTurns;
}

// Applique un tour complet (une ou plusieurs étapes) et renvoie une nouvelle grille.
function applyTurn(grid, turn) {
    const next = cloneGrid(grid);

    for (const step of turn) {
        const piece = next[step.fromRow][step.fromCol];
        if (!piece) continue;

        next[step.fromRow][step.fromCol] = null;
        if (step.capture) {
            next[step.capture.row][step.capture.col] = null;
        }

        const becomesKing = piece.isKing || isPromotionRow(piece.player, step.toRow);
        next[step.toRow][step.toCol] = { player: piece.player, isKing: becomesKing };
    }

    return next;
}

export const Rules = {
    BOARD_SIZE: BOARD_SIZE,
    inBounds: inBounds,
    cloneGrid: cloneGrid,
    getCaptureSequences: getCaptureSequences,
    getLegalTurns: getLegalTurns,
    applyTurn: applyTurn
};

class Piece {
    constructor(row, col, player) {
        this.row = row;
        this.col = col;
        this.player = player;
        this.isKing = false;
    }

    render(cell) {
        const piece = document.createElement('div');
        piece.className = `pion pion-j${this.player}${this.isKing ? ' dame' : ''}`;
        cell.appendChild(piece);
    }

    select() {
        const cell = document.querySelector(`#plateau [data-row="${this.row}"][data-col="${this.col}"]`);
        const pion = cell ? cell.querySelector('.pion') : null;
        if (pion) pion.classList.add('selectionne');
    }
}

export default Piece;
