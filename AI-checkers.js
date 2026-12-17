import { Rules } from './piece-checkers.js';

class AI {
    constructor(game) {
        this.game = game;
    }

    play() {
        if (this.game.state.gameOver) return;

        const round = this.game.roundId;
        this.game.state.isAIPlaying = true;

        const snapshot = this.game.board.snapshot();
        const legalTurns = Rules.getLegalTurns(snapshot, this.game.PLAYERS.AI);

        if (legalTurns.length === 0) {
            this.game.state.isAIPlaying = false;
            this.game.endGame(this.game.PLAYERS.HUMAN);
            return;
        }

        const difficulty = this.game.state.difficulty;
        const turn = this.chooseTurn(snapshot, legalTurns, difficulty);

        setTimeout(() => {
            if (round !== this.game.roundId || this.game.state.gameOver) return;

            const result = this.game.board.playTurn(turn);
            if (window.Site) {
                window.Site.sound.play(result.capturedAny ? 'capture' : 'move');
            }
            this.game.state.isAIPlaying = false;
            this.game.switchPlayer();
        }, 450);
    }

    chooseTurn(snapshot, legalTurns, difficulty) {
        if (difficulty === 'easy') {
            return this.selectRandom(legalTurns);
        }
        if (difficulty === 'hard') {
            return this.selectHard(snapshot, legalTurns);
        }
        return this.selectNormal(snapshot, legalTurns);
    }

    // Facile : n'importe quel coup légal, au hasard.
    selectRandom(legalTurns) {
        return legalTurns[Math.floor(Math.random() * legalTurns.length)];
    }

    // Normal : priorité aux prises (les plus rentables), sinon meilleure position.
    selectNormal(snapshot, legalTurns) {
        let bestScore = -Infinity;
        let bestTurns = [];

        for (const turn of legalTurns) {
            const score = this.evaluateTurn(snapshot, turn);
            if (score > bestScore) {
                bestScore = score;
                bestTurns = [turn];
            } else if (score === bestScore) {
                bestTurns.push(turn);
            }
        }

        return bestTurns[Math.floor(Math.random() * bestTurns.length)];
    }

    evaluateTurn(snapshot, turn) {
        let score = 0;
        for (const step of turn) {
            if (!step.capture) continue;
            const captured = snapshot[step.capture.row][step.capture.col];
            if (captured) score += captured.isKing ? 2.5 : 1;
        }
        const lastStep = turn[turn.length - 1];
        score += this.positionValue(lastStep.toRow, lastStep.toCol, 2) * 0.15;
        return score;
    }

    // Difficile : minimax avec élagage alpha-bêta sur 3 demi-coups.
    selectHard(snapshot, legalTurns) {
        const depth = 3;
        const ordered = this.orderTurns(legalTurns);
        let bestScore = -Infinity;
        let bestTurns = [];
        let alpha = -Infinity;

        for (const turn of ordered) {
            const nextGrid = Rules.applyTurn(snapshot, turn);
            const score = this.minimax(nextGrid, 1, depth - 1, alpha, Infinity);
            if (score > bestScore) {
                bestScore = score;
                bestTurns = [turn];
            } else if (score === bestScore) {
                bestTurns.push(turn);
            }
            if (score > alpha) alpha = score;
        }

        return bestTurns[Math.floor(Math.random() * bestTurns.length)];
    }

    minimax(grid, player, depth, alpha, beta) {
        const turns = Rules.getLegalTurns(grid, player);

        if (turns.length === 0) {
            // Le joueur qui doit jouer n'a aucun coup : il perd.
            return player === 2 ? -100000 - depth : 100000 + depth;
        }
        if (depth === 0) {
            return this.evaluate(grid);
        }

        const ordered = this.orderTurns(turns);

        if (player === 2) {
            let value = -Infinity;
            for (const turn of ordered) {
                const nextGrid = Rules.applyTurn(grid, turn);
                value = Math.max(value, this.minimax(nextGrid, 1, depth - 1, alpha, beta));
                alpha = Math.max(alpha, value);
                if (alpha >= beta) break;
            }
            return value;
        }

        let value = Infinity;
        for (const turn of ordered) {
            const nextGrid = Rules.applyTurn(grid, turn);
            value = Math.min(value, this.minimax(nextGrid, 2, depth - 1, alpha, beta));
            beta = Math.min(beta, value);
            if (alpha >= beta) break;
        }
        return value;
    }

    orderTurns(turns) {
        return turns.slice().sort((a, b) => {
            const capturesA = a.reduce((count, step) => count + (step.capture ? 1 : 0), 0);
            const capturesB = b.reduce((count, step) => count + (step.capture ? 1 : 0), 0);
            return capturesB - capturesA;
        });
    }

    evaluate(grid) {
        let score = 0;
        for (let row = 0; row < Rules.BOARD_SIZE; row++) {
            for (let col = 0; col < Rules.BOARD_SIZE; col++) {
                const piece = grid[row][col];
                if (!piece) continue;
                const base = piece.isKing ? 2.6 : 1;
                const value = base + this.positionValue(row, col, piece.player) * 0.08;
                score += piece.player === 2 ? value : -value;
            }
        }
        return score;
    }

    // Petite valeur de position : avancement vers la promotion + centre + bord.
    positionValue(row, col, player) {
        const size = Rules.BOARD_SIZE;
        const advance = player === 2
            ? row / (size - 1)
            : (size - 1 - row) / (size - 1);
        const center = 1 - Math.abs(col - (size - 1) / 2) / ((size - 1) / 2);
        const edge = (col === 0 || col === size - 1) ? 0.15 : 0;
        return advance * 2 + center * 0.6 + edge;
    }
}

export default AI;
