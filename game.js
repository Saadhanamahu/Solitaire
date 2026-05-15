// VARIABLES 
let Score   = 0;
let Moves   = 0;
let seconds = 0;
let timerInterval = null;

let dragCard    = null;
let dragSource  = null;
let dragCol     = null;
let dragIndex   = null;
let dragElement = null;
let dragStack   = [];

let history = [];

//JOKER VARIABLES
let jokerAppeared   = false;  
let jokerActive     = false; 
let jokerClicks     = 0;      
let jokerTimeout    = null;    
let jokerElement    = null;    

// CONSTANTS 
const SUITS = ["hearts", "diamonds", "clubs", "spades"];
const RANKS = [1,2,3,4,5,6,7,8,9,10,11,12,13];

//STATE 
let state = {
    stock:       [],
    waste:       [],
    foundations: [[],[],[],[]],
    tableau:     [[],[],[],[],[],[],[]]
};

//  INITIALIZATION
function CreateDeck() {
    let deck = [];
    for (let i = 0; i < SUITS.length; i++)
        for (let j = 0; j < RANKS.length; j++)
            deck.push({ suit: SUITS[i], rank: RANKS[j], faceUp: false });
    return deck;
}

function ShuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function DealCards(deck) {
    for (let i = 0; i < 7; i++) {
        for (let j = 0; j <= i; j++) {
            let card = deck.pop();
            if (j === i) card.faceUp = true;
            state.tableau[i].push(card);
        }
    }
    state.stock = deck;
}

function startGame() {
    state.stock       = [];
    state.waste       = [];
    state.foundations = [[],[],[],[]];
    state.tableau     = [[],[],[],[],[],[],[]];
    history           = [];
    Score = 0; Moves = 0; seconds = 0;
    removeJoker();
    jokerAppeared = false;
    jokerActive   = false;
    jokerClicks   = 0;
    if (jokerTimeout) clearTimeout(jokerTimeout);

    updateScoreDisplay();
    document.getElementById("timer").textContent = "Time: 0:00";

    let deck = CreateDeck();
    ShuffleDeck(deck);
    DealCards(deck);
    Render();
    scheduleJoker();
}

//  JOKER MECHANIC
function scheduleJoker() {
    if (Math.random() < 0.5) return;
    const delay = (15 + Math.floor(Math.random() * 30)) * 1000;
    jokerTimeout = setTimeout(spawnJoker, delay);
}

function spawnJoker() {
    if (jokerAppeared) return;
    jokerAppeared = true;
    jokerActive   = true;
    jokerClicks   = 0;

    jokerElement = document.createElement("div");
    jokerElement.id = "joker-card";
    jokerElement.innerHTML = `
        <div class="joker-inner">
            <div class="joker-top">🃏</div>
            <div class="joker-label">JOKER</div>
            <div class="joker-sub">Click me!</div>
        </div>
        <div class="joker-clicks" id="joker-click-count">+0</div>
    `;

    const x = 10 + Math.random() * 70;
    const y = 10 + Math.random() * 70;
    jokerElement.style.left = `${x}vw`;
    jokerElement.style.top  = `${y}vh`;

    document.body.appendChild(jokerElement);

    jokerElement.addEventListener("click", onJokerClick);

    jokerTimeout = setTimeout(removeJoker, 8000);
}

function onJokerClick(e) {
    e.stopPropagation();
    jokerClicks++;

    const points = jokerClicks * 5;   
    Score += points;
    updateScoreDisplay();
    showFloatingPoints(points, e.clientX, e.clientY);
    const counter = document.getElementById("joker-click-count");
    if (counter) counter.textContent = `+${jokerClicks * 5} pts`;
    jokerElement.classList.remove("joker-wiggle");
    void jokerElement.offsetWidth; 
    jokerElement.classList.add("joker-wiggle");

    if (jokerClicks >= 5) {
        jokerElement.classList.add("joker-flyaway");
        setTimeout(removeJoker, 600);
    }
}

function showFloatingPoints(points, x, y) {
    const el = document.createElement("div");
    el.classList.add("floating-points");
    el.textContent = `+${points}`;
    el.style.left = `${x}px`;
    el.style.top  = `${y}px`;
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
}

function removeJoker() {
    if (jokerElement) {
        jokerElement.remove();
        jokerElement = null;
    }
    jokerActive = false;
}

//  RENDER 
function returnRank(rank) {
    if (rank === 1)  return "A";
    if (rank === 11) return "J";
    if (rank === 12) return "Q";
    if (rank === 13) return "K";
    return rank;
}

function returnSymbol(suit) {
    return { hearts:"♥", diamonds:"♦", clubs:"♣", spades:"♠" }[suit];
}

function isRed(suit) {
    return suit === "hearts" || suit === "diamonds";
}

function createCard(card) {
    const div = document.createElement("div");
    div.classList.add("card");

    if (!card.faceUp) {
        div.classList.add("face-down");
        return div;
    }

    const symbol = returnSymbol(card.suit);
    const rank   = returnRank(card.rank);
    const colour = isRed(card.suit) ? "red" : "black";

    div.classList.add("face-up", colour);
    div.innerHTML = `
        <div class="card-top">${rank} ${symbol}</div>
        <div class="card-center">${symbol}</div>
        <div class="card-bottom">${rank} ${symbol}</div>
    `;
    return div;
}

function Render() {
    renderTableau();
    renderStock();
    renderWaste();
    renderFoundations();
}

function renderTableau() {
    for (let col = 0; col < 7; col++) {
        const colEl = document.getElementById(`column-${col + 1}`);
        colEl.innerHTML = "";

        state.tableau[col].forEach((card, index) => {
            const cardEl = createCard(card);
            cardEl.style.top    = `${index * 28}px`;
            cardEl.style.zIndex = index;

            if (card.faceUp) {
                cardEl.addEventListener("mousedown", (e) => {
                    e.stopPropagation();
                    OnMouseDown(e, card, "tableau", col, index);
                });
            }

            colEl.appendChild(cardEl);
        });
    }
}

function renderStock() {
    const el = document.getElementById("stock");
    el.innerHTML = "";
    if (state.stock.length > 0) {
        const cardEl = createCard({ faceUp: false });
        el.appendChild(cardEl);
    }
}

function renderWaste() {
    const el = document.getElementById("waste");
    el.innerHTML = "";
    if (state.waste.length === 0) return;

    const visible = state.waste.slice(-3);
    visible.forEach((card, index) => {
        const cardEl = createCard({ ...card, faceUp: true });
        cardEl.style.top    = `${index * 26}px`;
        cardEl.style.zIndex = index;

        if (index === visible.length - 1) {
            cardEl.addEventListener("mousedown", (e) => {
                e.stopPropagation();
                OnMouseDown(e, card, "waste", null, state.waste.length - 1);
            });
        }
        el.appendChild(cardEl);
    });
}

function renderFoundations() {
    const slots = document.querySelectorAll(".foundation");
    slots.forEach((slot, i) => {
        slot.innerHTML = "";
        const pile = state.foundations[i];
        if (pile.length > 0) {
            const top    = pile[pile.length - 1];
            const cardEl = createCard({ ...top, faceUp: true });
            slot.appendChild(cardEl);
        }
    });
}

//  STOCK -> WASTE

function handleStockClick() {
    saveState();
    if (state.stock.length > 0) {
        const card = state.stock.pop();
        card.faceUp = true;
        state.waste.push(card);
    } else {
        while (state.waste.length > 0) {
            const card = state.waste.pop();
            card.faceUp = false;
            state.stock.push(card);
        }
    }
    Moves++;
    updateScoreDisplay();
    Render();
}

//  MOVE VALIDATION
function isValidTableauMove(card, targetCol) {
    const col = state.tableau[targetCol];
    if (col.length === 0) return card.rank === 13;
    const topCard = col[col.length - 1];
    if (!topCard.faceUp) return false;
    return isRed(card.suit) !== isRed(topCard.suit) && card.rank === topCard.rank - 1;
}

function isValidFoundationMove(card, foundationIndex) {
    const pile = state.foundations[foundationIndex];
    if (pile.length === 0) return card.rank === 1;
    const top = pile[pile.length - 1];
    return card.suit === top.suit && card.rank === top.rank + 1;
}

//  AUTO-REVEAL
function revealTopCard() {
    for (let col = 0; col < 7; col++) {
        const column = state.tableau[col];
        if (column.length > 0 && !column[column.length - 1].faceUp) {
            column[column.length - 1].faceUp = true;
        }
    }
}

//  MOVE EXECUTION
function executeTableauMove(targetCol) {
    if (dragSource === "tableau") {
        const stack = state.tableau[dragCol].splice(dragIndex);
        stack.forEach(c => state.tableau[targetCol].push(c));
    } else if (dragSource === "waste") {
        const card = state.waste.pop();
        state.tableau[targetCol].push(card);
    }
    revealTopCard();
    Score += 5;
    Moves++;
    updateScoreDisplay();
    checkWin();
    Render();
}

function executeFoundationMove(foundationIndex) {
    let card;
    if (dragSource === "tableau") {
        card = state.tableau[dragCol].pop();
    } else if (dragSource === "waste") {
        card = state.waste.pop();
    }
    if (card) {
        state.foundations[foundationIndex].push(card);
        revealTopCard();
        Score += 10;
        Moves++;
        updateScoreDisplay();
        checkWin();
        Render();
    }
}

function tryMoveTo(target, index) {
    if (!dragCard) { cancelDrag(); return; }

    if (target === "tableau") {
        if (isValidTableauMove(dragCard, index)) {
            saveState();
            executeTableauMove(index);
        } else {
            cancelDrag();
        }
    } else if (target === "foundation") {
        if (isValidFoundationMove(dragCard, index)) {
            saveState();
            executeFoundationMove(index);
        } else {
            let placed = false;
            for (let i = 0; i < 4; i++) {
                if (isValidFoundationMove(dragCard, i)) {
                    saveState();
                    executeFoundationMove(i);
                    placed = true;
                    break;
                }
            }
            if (!placed) cancelDrag();
        }
    } else {
        cancelDrag();
    }
}

//  DRAG & DROP
function OnMouseDown(e, card, source, col, index) {
    e.preventDefault();
    saveState();

    dragCard   = card;
    dragSource = source;
    dragCol    = col;
    dragIndex  = index;

    dragElement = document.createElement("div");
    dragElement.style.position      = "fixed";
    dragElement.style.zIndex        = 1000;
    dragElement.style.pointerEvents = "none";
    dragElement.style.width         = "80px";

    if (source === "tableau") {
        dragStack = state.tableau[col].slice(index);
        dragStack.forEach((c, i) => {
            const ce = createCard(c);
            ce.style.position = "absolute";
            ce.style.top      = `${i * 28}px`;
            dragElement.appendChild(ce);
        });
        dragElement.style.height = `${105 + (dragStack.length - 1) * 28}px`;
    } else {
        dragStack = [card];
        const ce = createCard({ ...card, faceUp: true });
        ce.style.position = "absolute";
        ce.style.top = "0";
        dragElement.appendChild(ce);
        dragElement.style.height = "105px";
    }

    dragElement.style.left = `${e.clientX - 40}px`;
    dragElement.style.top  = `${e.clientY - 20}px`;
    document.body.appendChild(dragElement);
    Render();
}

document.addEventListener("mousemove", (e) => {
    if (!dragElement) return;
    dragElement.style.left = `${e.clientX - 40}px`;
    dragElement.style.top  = `${e.clientY - 20}px`;
});

document.addEventListener("mouseup", (e) => {
    if (!dragElement) return;

    document.body.removeChild(dragElement);
    dragElement = null;

    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (!target) { cancelDrag(); return; }

    const colEl = target.closest(".tableau-column");
    if (colEl) {
        const colIndex = parseInt(colEl.id.split("-")[1]) - 1;
        tryMoveTo("tableau", colIndex);
        return;
    }

    const foundEl = target.closest(".foundation");
    if (foundEl) {
        const slots = [...document.querySelectorAll(".foundation")];
        tryMoveTo("foundation", slots.indexOf(foundEl));
        return;
    }

    cancelDrag();
});

function cancelDrag() {
    dragCard   = null;
    dragSource = null;
    dragCol    = null;
    dragIndex  = null;
    dragStack  = [];
    Render();
}

//  UNDO
function saveState() {
    history.push({
        state: JSON.parse(JSON.stringify(state)),
        Score, Moves, seconds
    });
    if (history.length > 50) history.shift();
}

function undoMove() {
    if (history.length === 0) return;
    const prev = history.pop();
    state   = prev.state;
    Score   = prev.Score;
    Moves   = prev.Moves;
    seconds = prev.seconds;
    updateScoreDisplay();
    Render();
}

//  WIN 
function checkWin() {
    const won = state.foundations.every(f => f.length === 13);
    if (!won) return;
    clearInterval(timerInterval);
    setTimeout(() => showWinScreen(), 400);
}

function showWinScreen() {
    const old = document.getElementById("win-overlay");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.id = "win-overlay";
    overlay.innerHTML = `
        <div id="win-box">
            <div class="win-emoji">🌸</div>
            <h1>You Win!</h1>
            <p>Score: ${Score} &nbsp;|&nbsp; Moves: ${Moves}</p>
            <button id="win-new-game">Play Again</button>
        </div>
    `;
    document.body.appendChild(overlay);
    launchConfetti();

    document.getElementById("win-new-game").addEventListener("click", () => {
        overlay.remove();
        startGame();
        startTimer();
    });
}

function launchConfetti() {
    const colors = ["#f9a8d4","#c084fc","#fb7185","#a78bfa","#fde68a","#86efac"];
    for (let i = 0; i < 80; i++) {
        const el = document.createElement("div");
        el.classList.add("confetti-piece");
        el.style.left              = `${Math.random() * 100}vw`;
        el.style.background        = colors[Math.floor(Math.random() * colors.length)];
        el.style.animationDelay    = `${Math.random() * 1.5}s`;
        el.style.animationDuration = `${2 + Math.random() * 2}s`;
        el.style.width  = `${6 + Math.random() * 8}px`;
        el.style.height = `${6 + Math.random() * 8}px`;
        document.body.appendChild(el);
        el.addEventListener("animationend", () => el.remove());
    }
}

//  SCORE & TIMER

function updateScoreDisplay() {
    document.getElementById("score").textContent = `Score: ${Score}`;
    document.getElementById("moves").textContent = `Moves: ${Moves}`;
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        seconds++;
        const m = Math.floor(seconds / 60);
        const s = String(seconds % 60).padStart(2, "0");
        document.getElementById("timer").textContent = `Time: ${m}:${s}`;
    }, 1000);
}

//  EVENT LISTENERS

document.getElementById("stock").addEventListener("click", handleStockClick);
document.getElementById("undo-btn").addEventListener("click", undoMove);
document.getElementById("new-game-btn").addEventListener("click", () => {
    startGame();
    startTimer();
});

// ============================================================
startGame();
startTimer();