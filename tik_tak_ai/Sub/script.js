var currentPlayer = 'X';
const name1 = localStorage.getItem("name1");
const name2 = localStorage.getItem("name2");


window.addEventListener("load", () => {
    document.getElementById("player1").innerText = localStorage.getItem("name1");
    document.getElementById("player2").innerText = localStorage.getItem("name2");
    document.getElementById("turn").innerText = localStorage.getItem("name1");
})

const arr = Array(9).fill(null);

function showWinnerMessage(msg) {
    const msgDiv = document.createElement("div");
    msgDiv.innerText = msg;
    msgDiv.style.textAlign = "center";
    msgDiv.style.fontSize = "30px";
    msgDiv.style.marginTop = "20px";
    msgDiv.style.color = "#ff4757";
    msgDiv.style.textShadow = "1px 1px 5px rgba(255, 71, 87, 0.4)";
    msgDiv.style.fontWeight = "bold";
    document.body.appendChild(msgDiv);

    const rematchBtn = document.createElement("button");
    rematchBtn.innerText = "Rematch";
    rematchBtn.style.marginTop = "15px";
    rematchBtn.style.padding = "10px 20px";
    rematchBtn.style.fontSize = "20px";
    rematchBtn.style.cursor = "pointer";
    rematchBtn.style.backgroundColor = "#d4c6aa";
    rematchBtn.style.border = "1px solid #ccc";
    rematchBtn.style.borderRadius = "10px";
    rematchBtn.addEventListener("click", () => {
        window.location.reload();
    });
    
    const btnContainer = document.createElement("div");
    btnContainer.style.textAlign = "center";
    btnContainer.appendChild(rematchBtn);
    document.body.appendChild(btnContainer);

    const turnEl = document.querySelector(".turn");
    if (turnEl) turnEl.style.display = "none";
}

function checkWinner() {
    const winPatterns = [
        { indices: [0, 1, 2], class: 'line-row line-row-1' },
        { indices: [3, 4, 5], class: 'line-row line-row-2' },
        { indices: [6, 7, 8], class: 'line-row line-row-3' },
        { indices: [0, 3, 6], class: 'line-col line-col-1' },
        { indices: [1, 4, 7], class: 'line-col line-col-2' },
        { indices: [2, 5, 8], class: 'line-col line-col-3' },
        { indices: [0, 4, 8], class: 'line-diag-1' },
        { indices: [2, 4, 6], class: 'line-diag-2' }
    ];

    for (let i = 0; i < winPatterns.length; i++) {
        const [a, b, c] = winPatterns[i].indices;
        if (arr[a] !== null && arr[a] === arr[b] && arr[a] === arr[c]) {
            const line = document.getElementById("winning-line");
            line.className = winPatterns[i].class;

            if (currentPlayer == 'X') {
                showWinnerMessage(`Congratulations, ${name1} Your are the WINNER`);
            } else {
                if (name2 === "AI") {
                    showWinnerMessage("Ohhhh.... AI is the WINNER");
                } else {
                    showWinnerMessage(`Congratulations, ${name2} Your are the WINNER`);
                }
            }
            return true;
        }
    }

    if (!arr.some((e) => e === null)) {
        showWinnerMessage("OHHHH Match Draw!");
        return true;
    }
    return false;
}


function handleClick(el) {
    const id = Number(el.id);
    if (arr[id] !== null) return;

    arr[id] = currentPlayer;
    el.innerText = currentPlayer;
    let isGameOver = checkWinner();
    if (isGameOver) return;

    if (currentPlayer == 'X') {
        document.getElementById("turn").innerText = localStorage.getItem("name2");
    }
    else if (currentPlayer == 'O') {
        document.getElementById("turn").innerText = localStorage.getItem("name1");
    }
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

    if (localStorage.getItem("gameMode") === "vs-ai" && currentPlayer === 'O') {
        setTimeout(makeAIMove, 500);
    }
}

function checkWinState(board) {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    for (let i = 0; i < winPatterns.length; i++) {
        const [a, b, c] = winPatterns[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    if (!board.includes(null)) {
        return 'tie';
    }
    return null;
}

function minimax(board, depth, isMaximizing) {
    let result = checkWinState(board);
    if (result !== null) {
        if (result === 'O') return 10 - depth;
        if (result === 'X') return depth - 10;
        if (result === 'tie') return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'O';
                let score = minimax(board, depth + 1, false);
                board[i] = null;
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'X';
                let score = minimax(board, depth + 1, true);
                board[i] = null;
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function makeAIMove() {
    let available = [];
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === null) {
            available.push(i);
        }
    }
    
    if (available.length === 0) return;

    let difficulty = localStorage.getItem("aiDifficulty") || "high";
    let makeRandomMove = false;

    if (difficulty === "easy") {
        if (Math.random() < 0.8) makeRandomMove = true;
    } else if (difficulty === "medium") {
        if (Math.random() < 0.5) makeRandomMove = true;
    }

    let bestMove = -1;

    if (makeRandomMove) {
        let randomIndex = Math.floor(Math.random() * available.length);
        bestMove = available[randomIndex];
    } else {
        let bestScore = -Infinity;
        for (let i = 0; i < available.length; i++) {
            let index = available[i];
            arr[index] = 'O';
            let score = minimax(arr, 0, false);
            arr[index] = null;
            if (score > bestScore) {
                bestScore = score;
                bestMove = index;
            }
        }
    }

    if (bestMove !== -1) {
        let el = document.getElementById(bestMove.toString());
        handleClick(el);
    }
}