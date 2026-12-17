import AI from './AI-checkers.js';
import Board from './board-checkers.js';

class Game {
    constructor() {
        this.state = {
            currentPlayer: 1,
            isAIPlaying: false,
            gameOver: false
        };

        this.PLAYERS = {
            HUMAN: 1,
            AI: 2
        };

        this.board = new Board();
        this.ai = new AI(this);
        this.init();
    }

    init() {
        this.initEvents();
        this.updateInterface();
        this.setMessage('À toi de jouer : sélectionne un pion blanc.', 'neutral');
    }

    initEvents() {
        document.getElementById('plateau').addEventListener('click', (e) => this.handleClick(e));
        document.getElementById('nouvelle-partie').addEventListener('click', () => this.newGame());
    }

    setMessage(text, type) {
        const messageDisplay = document.getElementById('game-message');
        if (!messageDisplay) return;
        messageDisplay.textContent = text;
        messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
    }

    handleClick(event) {
        if (this.state.gameOver) return;
        if (this.state.currentPlayer === this.PLAYERS.AI || this.state.isAIPlaying) return;

        const cell = event.target.closest('.case');
        if (!cell) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);

        if (this.board.selectedPiece) {
            this.handleSelectedPieceMove(row, col);
        } else if (this.board.getPiece(row, col)?.player === this.PLAYERS.HUMAN) {
            this.board.selectPiece(row, col);
        }
    }

    handleSelectedPieceMove(row, col) {
        const move = this.board.possibleMoves.find(m => m.row === row && m.col === col);
        if (move) {
            this.board.movePiece(move);
            this.switchPlayer();
        } else {
            this.board.unselectPiece();
            // Cliquer sur un autre de ses pions le sélectionne directement.
            if (this.board.getPiece(row, col)?.player === this.PLAYERS.HUMAN) {
                this.board.selectPiece(row, col);
            }
        }
    }

    hasAnyMove(player) {
        for (let row = 0; row < this.board.BOARD_SIZE; row++) {
            for (let col = 0; col < this.board.BOARD_SIZE; col++) {
                const piece = this.board.getPiece(row, col);
                if (piece && piece.player === player) {
                    if (piece.calculatePossibleMoves(this.board).length > 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    switchPlayer() {
        if (this.state.gameOver) return;

        this.state.currentPlayer = this.state.currentPlayer === this.PLAYERS.HUMAN ?
            this.PLAYERS.AI : this.PLAYERS.HUMAN;

        this.updateInterface();

        // Un joueur sans aucun coup possible (ou sans pion) perd la partie.
        if (!this.hasAnyMove(this.state.currentPlayer)) {
            this.endGame(this.state.currentPlayer === this.PLAYERS.HUMAN ? this.PLAYERS.AI : this.PLAYERS.HUMAN);
            return;
        }

        if (this.state.currentPlayer === this.PLAYERS.HUMAN) {
            this.setMessage('À toi de jouer : sélectionne un pion blanc.', 'neutral');
        } else {
            this.setMessage("L'IA réfléchit…", 'neutral');
            setTimeout(() => this.ai.play(), 500);
        }
    }

    endGame(winner) {
        this.state.gameOver = true;
        this.state.isAIPlaying = false;
        this.board.unselectPiece();
        document.getElementById('joueur-actuel').textContent = 'Partie terminée';
        if (winner === this.PLAYERS.HUMAN) {
            this.setMessage('Vous avez gagné !', '');
        } else {
            this.setMessage("L'IA a gagné !", 'error');
        }
    }

    updateInterface() {
        const scores = this.board.calculateScores();
        document.getElementById('score-j1').textContent = scores[this.PLAYERS.HUMAN];
        document.getElementById('score-j2').textContent = scores[this.PLAYERS.AI];

        if (!this.state.gameOver) {
            document.getElementById('joueur-actuel').textContent =
                this.state.currentPlayer === this.PLAYERS.HUMAN ? "1 (Vous)" : "2 (IA)";
        }
    }

    newGame() {
        location.reload();
    }
}

export default Game;
