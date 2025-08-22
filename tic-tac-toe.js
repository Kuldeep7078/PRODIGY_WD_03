(function() {
	"use strict";

	const HUMAN = "X";
	const AI = "O";

	const statusText = document.getElementById("statusText");
	const yearEl = document.getElementById("year");
	const resetBtn = document.getElementById("resetBtn");
	const modeSelect = document.getElementById("mode");
	const difficultySelect = document.getElementById("aiDifficulty");
	const cells = Array.from(document.querySelectorAll(".cell"));

	const winningLines = [
		[0, 1, 2], [3, 4, 5], [6, 7, 8],
		[0, 3, 6], [1, 4, 7], [2, 5, 8],
		[0, 4, 8], [2, 4, 6]
	];

	let board = Array(9).fill(null);
	let currentPlayer = HUMAN;
	let gameOver = false;

	function init() {
		cells.forEach(cell => {
			cell.addEventListener("click", onCellClick);
		});
		resetBtn.addEventListener("click", resetGame);
		modeSelect.addEventListener("change", () => {
			resetGame();
			updateStatus();
			scheduleAIMoveIfNeeded();
		});
		difficultySelect.addEventListener("change", () => {
			resetGame();
		});
		updateYear();
		updateStatus();
	}

	function onCellClick(e) {
		const index = Number(e.currentTarget.getAttribute("data-index"));
		if (gameOver || board[index] !== null) return;
		if (isAITurn()) return; // ignore clicks during AI's move

		makeMove(index, currentPlayer);
		const result = evaluateBoard(board);
		handleResult(result);

		scheduleAIMoveIfNeeded();
	}

	function scheduleAIMoveIfNeeded() {
		if (modeSelect.value === "ai" && !gameOver && currentPlayer === AI) {
			setTimeout(() => {
				const index = difficultySelect.value === "easy" ? pickRandomMove(board) : computeBestMove(board, AI);
				if (index !== null) {
					makeMove(index, AI);
					const result = evaluateBoard(board);
					handleResult(result);
				}
			}, 300);
		}
	}

	function makeMove(index, player) {
		board[index] = player;
		render();
		currentPlayer = player === HUMAN ? AI : HUMAN;
		updateStatus();
	}

	function render() {
		cells.forEach((cell, idx) => {
			cell.textContent = board[idx] || "";
			cell.classList.toggle("x", board[idx] === "X");
			cell.classList.toggle("o", board[idx] === "O");
		});
	}

	function updateStatus(message) {
		if (message) {
			statusText.textContent = message;
			return;
		}
		if (gameOver) return; // message already set
		statusText.textContent = `${currentPlayer}'s turn`;
	}

	function evaluateBoard(b) {
		for (const [a, c, d] of winningLines) {
			if (b[a] && b[a] === b[c] && b[a] === b[d]) {
				return { type: "win", winner: b[a], line: [a, c, d] };
			}
		}
		if (b.every(v => v !== null)) {
			return { type: "draw" };
		}
		return { type: "ongoing" };
	}

	function handleResult(result) {
		if (result.type === "win") {
			gameOver = true;
			result.line.forEach(i => cells[i].classList.add("win"));
			updateStatus(`${result.winner} wins!`);
			disableBoard();
			return true;
		}
		if (result.type === "draw") {
			gameOver = true;
			updateStatus("It's a draw!");
			disableBoard();
			return true;
		}
		return false;
	}

	function disableBoard() {
		cells.forEach(c => c.disabled = true);
	}

	function enableBoard() {
		cells.forEach(c => c.disabled = false);
	}

	function resetGame() {
		board = Array(9).fill(null);
		currentPlayer = HUMAN;
		gameOver = false;
		cells.forEach(c => c.classList.remove("win"));
		enableBoard();
		render();
		updateStatus("X's turn");
		// in AI mode, human starts as X; AI goes only after human moves
	}

	function isAITurn() {
		return modeSelect.value === "ai" && currentPlayer === AI;
	}

	function pickRandomMove(b) {
		const empty = b.map((v, i) => v === null ? i : null).filter(i => i !== null);
		if (empty.length === 0) return null;
		const r = Math.floor(Math.random() * empty.length);
		return empty[r];
	}

	// Minimax for unbeatable AI
	function computeBestMove(b, player) {
		let bestScore = -Infinity;
		let move = null;
		for (let i = 0; i < 9; i++) {
			if (b[i] === null) {
				b[i] = player;
				const score = minimax(b, 0, false);
				b[i] = null;
				if (score > bestScore) { bestScore = score; move = i; }
			}
		}
		return move;
	}

	function minimax(b, depth, isMaximizing) {
		const res = evaluateBoard(b);
		if (res.type === "win") {
			return res.winner === AI ? 10 - depth : depth - 10;
		}
		if (res.type === "draw") return 0;

		if (isMaximizing) {
			let best = -Infinity;
			for (let i = 0; i < 9; i++) {
				if (b[i] === null) {
					b[i] = AI;
					best = Math.max(best, minimax(b, depth + 1, false));
					b[i] = null;
				}
			}
			return best;
		} else {
			let best = Infinity;
			for (let i = 0; i < 9; i++) {
				if (b[i] === null) {
					b[i] = HUMAN;
					best = Math.min(best, minimax(b, depth + 1, true));
					b[i] = null;
				}
			}
			return best;
		}
	}

	function updateYear() {
		if (yearEl) yearEl.textContent = String(new Date().getFullYear());
	}

	init();
})(); 