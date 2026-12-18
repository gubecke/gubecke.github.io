import Piece, { Rules } from './piece-checkers.js';

class Board {
    constructor() {
        this.BOARD_SIZE = Rules.BOARD_SIZE;
        this.grid = [];
        this.cells = [];
        this.selectedPiece = null;
        this.possibleTurns = [];
        this.playedSteps = [];
        this.boardElement = null;
        this.init();
    }

    init() {
        this.selectedPiece = null;
        this.possibleTurns = [];
        this.playedSteps = [];
        this.grid = [];
        this.cells = [];

        const boardElement = document.getElementById('plateau');
        boardElement.innerHTML = '';
        this.boardElement = boardElement;

        for (let row = 0; row < this.BOARD_SIZE; row++) {
            this.grid[row] = [];
            this.cells[row] = [];
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                this.createCell(row, col);
            }
        }

        this.updateAriaLabels();
    }

    reset() {
        this.init();
    }

    // Reconstruit le plateau depuis une grille légère (reprise de partie).
    restore(snapshot) {
        this.init();
        if (!Array.isArray(snapshot) || snapshot.length !== this.BOARD_SIZE) return false;
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            if (!Array.isArray(snapshot[row]) || snapshot[row].length !== this.BOARD_SIZE) return false;
        }
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                const data = snapshot[row][col];
                const cell = this.cells[row][col];
                const oldPion = cell.querySelector('.pion');
                if (oldPion) oldPion.remove();
                this.grid[row][col] = null;
                if (!data) continue;
                if (data.player !== 1 && data.player !== 2) return false;
                const piece = new Piece(row, col, data.player);
                piece.isKing = !!data.isKing;
                this.grid[row][col] = piece;
                piece.render(cell);
            }
        }
        this.updateAriaLabels();
        return true;
    }

    createCell(row, col) {
        const dark = (row + col) % 2 !== 0;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `case no-bounce ${dark ? 'case-foncee' : 'case-claire'}`;
        cell.dataset.row = row;
        cell.dataset.col = col;

        this.grid[row][col] = null;

        if (dark) {
            if (row < 4) {
                const piece = new Piece(row, col, 2);
                this.grid[row][col] = piece;
                piece.render(cell);
            } else if (row > 5) {
                const piece = new Piece(row, col, 1);
                this.grid[row][col] = piece;
                piece.render(cell);
            }
        }

        this.cells[row][col] = cell;
        this.boardElement.appendChild(cell);
    }

    getPiece(row, col) {
        if (!Rules.inBounds(row, col)) return null;
        return this.grid[row][col];
    }

    isValidPosition(row, col) {
        return Rules.inBounds(row, col);
    }

    // Grille légère (sans DOM) utilisée par les règles et l'IA.
    snapshot() {
        return this.grid.map(row => row.map(piece => (
            piece ? { player: piece.player, isKing: piece.isKing } : null
        )));
    }

    getLegalTurnsForPlayer(player) {
        return Rules.getLegalTurns(this.snapshot(), player);
    }

    selectPiece(row, col) {
        const piece = this.getPiece(row, col);
        if (!piece) return false;

        const turns = this.getLegalTurnsForPlayer(piece.player)
            .filter(turn => turn[0].fromRow === row && turn[0].fromCol === col);
        if (turns.length === 0) return false;

        this.unselectPiece();
        this.selectedPiece = piece;
        this.possibleTurns = turns;
        this.playedSteps = [];
        piece.select();
        this.highlightNextSteps();
        return true;
    }

    unselectPiece() {
        if (this.selectedPiece) {
            const cell = this.cells[this.selectedPiece.row][this.selectedPiece.col];
            const pion = cell ? cell.querySelector('.pion') : null;
            if (pion) pion.classList.remove('selectionne');
        }
        this.clearHighlights();
        this.selectedPiece = null;
        this.possibleTurns = [];
        this.playedSteps = [];
    }

    clearHighlights() {
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                if (this.cells[row][col]) this.cells[row][col].classList.remove('case-possible');
            }
        }
    }

    highlightNextSteps() {
        this.clearHighlights();
        const destinations = new Set();
        const stepIndex = this.playedSteps.length;

        this.possibleTurns.forEach(turn => {
            const step = turn[stepIndex];
            if (step) destinations.add(step.toRow * this.BOARD_SIZE + step.toCol);
        });

        destinations.forEach(key => {
            const row = Math.floor(key / this.BOARD_SIZE);
            const col = key % this.BOARD_SIZE;
            this.cells[row][col].classList.add('case-possible');
        });
    }

    // Joue une étape du tour en cours. Renvoie null si la case n'est pas une destination valide.
    tryStep(toRow, toCol) {
        if (!this.selectedPiece) return null;

        const stepIndex = this.playedSteps.length;
        const matching = this.possibleTurns.filter(turn => {
            const step = turn[stepIndex];
            return step && step.toRow === toRow && step.toCol === toCol;
        });
        if (matching.length === 0) return null;

        const step = matching[0][stepIndex];
        this.applyStep(step);
        this.playedSteps.push(step);
        this.possibleTurns = matching;

        const canContinue = this.possibleTurns.some(turn => turn.length > this.playedSteps.length);

        if (canContinue) {
            this.possibleTurns = this.possibleTurns.filter(turn => turn.length > this.playedSteps.length);
            this.highlightNextSteps();
            return { finished: false, capture: !!step.capture, promotes: step.promotes };
        }

        const capture = !!step.capture;
        const promotes = step.promotes;
        this.unselectPiece();
        return { finished: true, capture: capture, promotes: promotes };
    }

    // Joue un tour complet choisi par l'IA.
    playTurn(turn) {
        let capturedAny = false;
        for (const step of turn) {
            this.applyStep(step);
            if (step.capture) capturedAny = true;
        }
        this.updateAriaLabels();
        return { capturedAny: capturedAny };
    }

    applyStep(step) {
        const piece = this.grid[step.fromRow][step.fromCol];
        if (!piece) return;

        this.grid[step.fromRow][step.fromCol] = null;
        this.grid[step.toRow][step.toCol] = piece;
        piece.row = step.toRow;
        piece.col = step.toCol;

        if (step.capture) {
            this.grid[step.capture.row][step.capture.col] = null;
            const capturedPion = this.cells[step.capture.row][step.capture.col].querySelector('.pion');
            if (capturedPion) capturedPion.remove();
        }

        const fromCell = this.cells[step.fromRow][step.fromCol];
        const toCell = this.cells[step.toRow][step.toCol];
        const pion = fromCell.querySelector('.pion');
        if (pion) {
            fromCell.removeChild(pion);
            toCell.appendChild(pion);
        }

        this.checkForKing(piece);
        this.updateAriaLabels();
    }

    checkForKing(piece) {
        if (!piece.isKing && Rules.inBounds(piece.row, piece.col)) {
            if ((piece.player === 1 && piece.row === 0) || (piece.player === 2 && piece.row === this.BOARD_SIZE - 1)) {
                piece.isKing = true;
            }
        }
        const cell = this.cells[piece.row][piece.col];
        const pion = cell ? cell.querySelector('.pion') : null;
        if (pion) pion.classList.toggle('dame', piece.isKing);
    }

    calculateScores() {
        const scores = { 1: 0, 2: 0 };
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                const piece = this.grid[row][col];
                if (piece) scores[piece.player]++;
            }
        }
        return scores;
    }

    updateAriaLabels() {
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                const cell = this.cells[row][col];
                if (!cell) continue;
                const piece = this.grid[row][col];
                let content = 'vide';
                if (piece) {
                    content = piece.player === 1 ? 'pion blanc' : 'pion noir';
                    if (piece.isKing) content += ' (dame)';
                }
                cell.setAttribute('aria-label', `Case ligne ${row + 1} colonne ${col + 1} : ${content}`);
            }
        }
    }
}

export default Board;
