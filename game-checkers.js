import AI from './AI-checkers.js';
import Board from './board-checkers.js';

class Game {
    constructor() {
        this.roundId = 0;
        this.state = {
            currentPlayer: 1,
            isAIPlaying: false,
            gameOver: false,
            difficulty: 'normal'
        };

        this.PLAYERS = {
            HUMAN: 1,
            AI: 2
        };

        this.DIFFICULTY_LABELS = {
            easy: 'Facile',
            normal: 'Normal',
            hard: 'Difficile'
        };

        this.shareText = '';
        this.history = [];
        this.hintTurn = null;
        this.aiTimer = null;
        this.HISTORY_LIMIT = 20;

        this.dom = {
            plateau: document.getElementById('plateau'),
            joueurActuel: document.getElementById('joueur-actuel'),
            scoreJ1: document.getElementById('score-j1'),
            scoreJ2: document.getElementById('score-j2'),
            message: document.getElementById('game-message'),
            wins: document.getElementById('wins'),
            difficulty: document.getElementById('difficulty'),
            nouvellePartie: document.getElementById('nouvelle-partie'),
            undoButton: document.getElementById('undo-button'),
            hintButton: document.getElementById('hint-button'),
            shareButton: document.getElementById('share-button')
        };

        this.board = new Board();
        this.ai = new AI(this);
        this.init();
    }

    init() {
        if (this.dom.difficulty) {
            this.dom.difficulty.value = this.state.difficulty;
        }
        this.initEvents();
        this.updateInterface();
        this.updateWins();
        this.setMessage('À toi de jouer : sélectionne un pion blanc.', 'neutral');
        this.tryRestore();
    }

    clearSave() {
        if (window.Site) window.Site.clearSave('checkers');
    }

    persistSave() {
        if (!window.Site || this.state.gameOver) return;
        window.Site.saveGame('checkers', {
            difficulty: this.state.difficulty,
            currentPlayer: this.state.currentPlayer,
            grid: this.board.snapshot()
        });
    }

    tryRestore() {
        if (!window.Site) return;
        const saved = window.Site.getSave('checkers');
        if (!saved || typeof saved !== 'object') return;
        if (!['easy', 'normal', 'hard'].includes(saved.difficulty)) return;
        if (saved.currentPlayer !== this.PLAYERS.HUMAN && saved.currentPlayer !== this.PLAYERS.AI) return;
        if (!Array.isArray(saved.grid) || saved.grid.length !== this.board.BOARD_SIZE) return;

        // Si la sauvegarde est invalide, on revient au plateau de départ.
        const defaultGrid = this.board.snapshot();
        if (!this.board.restore(saved.grid)) {
            this.board.restore(defaultGrid);
            return;
        }
        const scores = this.board.calculateScores();
        const hasMoves = this.board.getLegalTurnsForPlayer(saved.currentPlayer).length > 0;
        if (scores[this.PLAYERS.HUMAN] === 0 || scores[this.PLAYERS.AI] === 0 || !hasMoves) {
            this.board.restore(defaultGrid);
            return;
        }

        this.state.difficulty = saved.difficulty;
        if (this.dom.difficulty) this.dom.difficulty.value = saved.difficulty;
        this.state.currentPlayer = saved.currentPlayer;
        this.state.gameOver = false;
        this.state.isAIPlaying = false;
        this.shareText = '';
        this.history = [];
        this.clearHint();
        if (this.dom.shareButton) this.dom.shareButton.classList.add('hidden');
        this.updateInterface();
        window.Site.showToast('Partie précédente reprise.');
        if (this.state.currentPlayer === this.PLAYERS.AI) {
            this.setMessage("L'ordinateur réfléchit…", 'neutral');
            this.scheduleAIMove();
        } else {
            this.setMessage('Partie précédente reprise : à toi de jouer.', 'neutral');
        }
        this.updateButtons();
    }

    scheduleAIMove() {
        const round = this.roundId;
        clearTimeout(this.aiTimer);
        this.aiTimer = setTimeout(() => {
            if (round === this.roundId && !this.state.gameOver) {
                this.ai.play();
            }
        }, 450);
    }

    initEvents() {
        this.dom.plateau.addEventListener('click', (event) => this.handleClick(event));
        this.dom.nouvellePartie.addEventListener('click', () => this.newGame());
        if (this.dom.undoButton) {
            this.dom.undoButton.addEventListener('click', () => this.undoMove());
        }
        if (this.dom.hintButton) {
            this.dom.hintButton.addEventListener('click', () => this.showHint());
        }

        if (this.dom.difficulty) {
            this.dom.difficulty.addEventListener('change', (event) => {
                this.state.difficulty = event.target.value;
            });
        }

        if (this.dom.shareButton) {
            this.dom.shareButton.addEventListener('click', () => {
                window.Site.shareScore(
                    'Checkers',
                    this.shareText || "J'ai joué à Checkers sur Guillaume Becker Games !"
                );
            });
        }
    }

    setMessage(text, type) {
        if (!this.dom.message) return;
        this.dom.message.textContent = text;
        this.dom.message.className = 'game-message' + (type ? ' ' + type : '');
    }

    clearHint() {
        if (this.hintTurn && this.board && this.board.cells) {
            this.board.cells.forEach(row => row.forEach(cell => {
                if (cell) cell.classList.remove('case-hint-from', 'case-hint-to');
            }));
        }
        this.hintTurn = null;
    }

    updateButtons() {
        if (this.dom.undoButton) {
            this.dom.undoButton.disabled = this.history.length === 0 || this.state.gameOver;
        }
        if (this.dom.hintButton) {
            const canHint = !this.state.gameOver &&
                this.state.currentPlayer === this.PLAYERS.HUMAN &&
                !this.state.isAIPlaying &&
                this.board.playedSteps.length === 0;
            this.dom.hintButton.disabled = !canHint;
        }
    }

    showHint() {
        if (this.state.gameOver) return;
        if (this.state.currentPlayer !== this.PLAYERS.HUMAN || this.state.isAIPlaying) return;
        if (this.board.playedSteps.length > 0) return;

        const snapshot = this.board.snapshot();
        const turns = this.board.getLegalTurnsForPlayer(this.PLAYERS.HUMAN);
        if (turns.length === 0) return;

        let turn = null;
        if (this.ai && typeof this.ai.chooseTurn === 'function') {
            turn = this.ai.chooseTurn(snapshot, turns, 'normal');
        }
        if (!turn) turn = turns[0];

        const first = turn[0];
        const last = turn[turn.length - 1];
        this.clearHint();
        this.hintTurn = turn;

        const fromCell = this.board.cells[first.fromRow] && this.board.cells[first.fromRow][first.fromCol];
        const toCell = this.board.cells[last.toRow] && this.board.cells[last.toRow][last.toCol];
        if (fromCell) fromCell.classList.add('case-hint-from');
        if (toCell) toCell.classList.add('case-hint-to');

        this.setMessage(
            'Indice : déplace le pion de la ligne ' + (first.fromRow + 1) + ', colonne ' + (first.fromCol + 1) +
            ' vers la ligne ' + (last.toRow + 1) + ', colonne ' + (last.toCol + 1) + '.',
            'neutral'
        );
        if (window.Site) window.Site.sound.play('click');
        this.updateButtons();
    }

    undoMove() {
        if (this.state.gameOver || this.history.length === 0) return;
        // Change le numéro de tour et annule le timer : le coup de l'IA en attente ou en cours est ignoré.
        this.roundId += 1;
        clearTimeout(this.aiTimer);
        this.aiTimer = null;
        this.state.isAIPlaying = false;
        const previous = this.history.pop();
        if (!this.board.restore(previous.grid)) return;
        this.state.currentPlayer = this.PLAYERS.HUMAN;
        this.state.gameOver = false;
        this.shareText = '';
        if (this.dom.shareButton) this.dom.shareButton.classList.add('hidden');
        this.clearHint();
        this.updateInterface();
        this.persistSave();
        this.updateButtons();
        if (window.Site) window.Site.sound.play('click');
        this.setMessage('Coup annulé. À toi de jouer : sélectionne un pion blanc.', 'neutral');
    }

    handleClick(event) {
        if (this.state.gameOver) return;
        if (this.state.currentPlayer === this.PLAYERS.AI || this.state.isAIPlaying) return;

        const cell = event.target.closest('.case');
        if (!cell) return;

        const row = parseInt(cell.dataset.row, 10);
        const col = parseInt(cell.dataset.col, 10);

        if (this.board.selectedPiece) {
            this.handleSelectedPieceAction(row, col);
        } else {
            this.trySelectPiece(row, col);
        }
    }

    trySelectPiece(row, col) {
        const piece = this.board.getPiece(row, col);
        if (!piece || piece.player !== this.PLAYERS.HUMAN) return;

        const legalTurns = this.board.getLegalTurnsForPlayer(this.PLAYERS.HUMAN);
        const capturesMandatory = legalTurns.length > 0 && !!legalTurns[0][0].capture;
        const pieceTurns = legalTurns.filter(
            turn => turn[0].fromRow === row && turn[0].fromCol === col
        );

        if (pieceTurns.length === 0) {
            if (capturesMandatory) {
                this.setMessage('Prise obligatoire : tu dois capturer un pion adverse !', 'error');
            } else {
                this.setMessage('Ce pion ne peut pas bouger.', 'error');
            }
            return;
        }

        this.clearHint();
        this.board.selectPiece(row, col);

        if (pieceTurns[0][0].capture) {
            this.setMessage('Prise : choisis la case où ton pion atterrit.', 'neutral');
        } else {
            this.setMessage('Déplace ton pion sur une case jaune.', 'neutral');
        }
    }

    handleSelectedPieceAction(row, col) {
        const isFirstStep = this.board.playedSteps.length === 0;
        const beforeGrid = isFirstStep ? this.board.snapshot() : null;
        const result = this.board.tryStep(row, col);

        if (!result) {
            if (this.board.playedSteps.length > 0) {
                // Pendant une prise multiple, le pion doit continuer sa série de prises.
                this.setMessage('Prise multiple : tu dois continuer la prise avec ce pion !', 'error');
                return;
            }
            this.board.unselectPiece();
            // Cliquer sur un autre de ses pions le sélectionne directement.
            this.trySelectPiece(row, col);
            return;
        }

        if (isFirstStep) {
            this.history.push({ grid: beforeGrid });
            if (this.history.length > this.HISTORY_LIMIT) this.history.shift();
        }
        this.clearHint();

        window.Site.sound.play(result.capture ? 'capture' : 'move');

        if (!result.finished) {
            this.setMessage('Prise multiple : continue avec le même pion !', 'neutral');
            this.updateButtons();
            return;
        }

        this.switchPlayer();
    }

    switchPlayer() {
        if (this.state.gameOver) return;
        this.clearHint();

        this.state.currentPlayer = this.state.currentPlayer === this.PLAYERS.HUMAN
            ? this.PLAYERS.AI
            : this.PLAYERS.HUMAN;

        this.updateInterface();

        // Un joueur sans aucun coup possible (ou sans pion) perd la partie.
        if (this.board.getLegalTurnsForPlayer(this.state.currentPlayer).length === 0) {
            this.endGame(this.state.currentPlayer === this.PLAYERS.HUMAN ? this.PLAYERS.AI : this.PLAYERS.HUMAN);
            return;
        }

        this.persistSave();

        if (this.state.currentPlayer === this.PLAYERS.HUMAN) {
            this.setMessage('À toi de jouer : sélectionne un pion blanc.', 'neutral');
        } else {
            this.setMessage("L'ordinateur réfléchit…", 'neutral');
            this.scheduleAIMove();
        }
    }

    endGame(winner) {
        this.state.gameOver = true;
        this.state.isAIPlaying = false;
        clearTimeout(this.aiTimer);
        this.aiTimer = null;
        this.clearSave();
        this.clearHint();
        this.board.unselectPiece();
        this.dom.joueurActuel.textContent = 'Partie terminée';

        if (winner === this.PLAYERS.HUMAN) {
            window.Site.recordWin('checkers');
            window.Site.unlockAchievement('checkers-win');
            if (this.state.difficulty === 'hard') {
                window.Site.unlockAchievement('checkers-hard');
            }
            window.Site.sound.play('win');
            this.setMessage('Vous avez gagné !', '');

            const modeText = this.state.difficulty === 'normal'
                ? ''
                : ' en mode ' + (this.DIFFICULTY_LABELS[this.state.difficulty] || 'Normal');
            this.shareText = "J'ai battu l'ordinateur à Checkers" + modeText + ' sur Guillaume Becker Games !';
            if (this.dom.shareButton) this.dom.shareButton.classList.remove('hidden');
        } else {
            window.Site.recordPlay('checkers');
            window.Site.sound.play('lose');
            this.setMessage("L'IA a gagné !", 'error');
            if (this.dom.shareButton) this.dom.shareButton.classList.add('hidden');
        }

        this.updateWins();
        this.updateInterface();
    }

    updateInterface() {
        const scores = this.board.calculateScores();
        this.dom.scoreJ1.textContent = scores[this.PLAYERS.HUMAN];
        this.dom.scoreJ2.textContent = scores[this.PLAYERS.AI];

        if (!this.state.gameOver) {
            this.dom.joueurActuel.textContent =
                this.state.currentPlayer === this.PLAYERS.HUMAN ? '1 (Vous)' : '2 (IA)';
        }
        this.updateButtons();
    }

    updateWins() {
        if (!this.dom.wins) return;
        this.dom.wins.textContent = window.Site.getRecord('checkers').wins;
    }

    newGame() {
        this.roundId += 1;
        clearTimeout(this.aiTimer);
        this.aiTimer = null;
        this.clearSave();
        this.clearHint();
        this.history = [];
        this.state.gameOver = false;
        this.state.isAIPlaying = false;
        this.state.currentPlayer = this.PLAYERS.HUMAN;
        this.state.difficulty = this.dom.difficulty ? this.dom.difficulty.value : 'normal';

        this.board.reset();
        this.shareText = '';
        if (this.dom.shareButton) this.dom.shareButton.classList.add('hidden');

        this.updateInterface();
        this.updateWins();
        this.setMessage('À toi de jouer : sélectionne un pion blanc.', 'neutral');
    }
}

export default Game;
