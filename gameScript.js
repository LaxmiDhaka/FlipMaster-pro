const cardSymbols = ["🐟", "🦀", "🐠", "🐡", "🐬", "🐳", "🦐", "🐚"];
const board = document.getElementById("gameBoard");
const moveCount = document.getElementById("moveCount");
const matchCount = document.getElementById("matchCount");
const message = document.getElementById("message");
const resetBtn = document.getElementById("resetBtn");

let cards = [];
let firstCard = null;
let secondCard = null;
let moves = 0;
let matchedPairs = 0;
let lockBoard = false;

function fisherYatesShuffle(items) {
  const deck = [...items];

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

function buildDeck() {
  const pairs = cardSymbols.flatMap((symbol) => [symbol, symbol]);
  return fisherYatesShuffle(pairs).map((symbol, index) => ({
    id: index,
    symbol,
    matched: false,
    revealed: false,
  }));
}

function updateScoreboard() {
  moveCount.textContent = String(moves);
  matchCount.textContent = `${matchedPairs} / ${cardSymbols.length}`;
}

function setMessage(text) {
  message.textContent = text;
}

function revealCard(cardElement) {
  cardElement.classList.add("revealed");
}

function hideCard(cardElement) {
  cardElement.classList.remove("revealed");
}

function markMatched(cardElement) {
  cardElement.classList.add("matched");
}

function renderBoard() {
  board.innerHTML = "";

  cards.forEach((card) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card";
    button.dataset.id = String(card.id);
    button.dataset.symbol = card.symbol;
    button.setAttribute("aria-label", "Hidden card");

    const front = document.createElement("span");
    front.className = "card-face card-front";
    front.textContent = card.symbol;

    const back = document.createElement("span");
    back.className = "card-face card-back";
    back.textContent = "?";

    button.append(front, back);
    button.addEventListener("click", () => handleCardClick(button, card));
    board.appendChild(button);
  });
}

function handleCardClick(cardElement, card) {
  if (lockBoard || card.revealed || card.matched) {
    return;
  }

  revealCard(cardElement);
  card.revealed = true;

  if (!firstCard) {
    firstCard = { card, element: cardElement };
    setMessage("Pick one more card!");
    return;
  }

  secondCard = { card, element: cardElement };
  moves += 1;
  updateScoreboard();

  if (firstCard.card.symbol === secondCard.card.symbol) {
    firstCard.card.matched = true;
    secondCard.card.matched = true;
    markMatched(firstCard.element);
    markMatched(secondCard.element);
    matchedPairs += 1;
    updateScoreboard();
    setMessage("Nice match!");
    firstCard = null;
    secondCard = null;

    if (matchedPairs === cardSymbols.length) {
      setMessage("You won! Press New Game to play again.");
    }

    return;
  }

  lockBoard = true;
  setMessage("Not a match — try again.");

  window.setTimeout(() => {
    hideCard(firstCard.element);
    hideCard(secondCard.element);
    firstCard.card.revealed = false;
    secondCard.card.revealed = false;
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    setMessage("Find all the pairs!");
  }, 700);
}

function resetGame() {
  cards = buildDeck();
  firstCard = null;
  secondCard = null;
  moves = 0;
  matchedPairs = 0;
  lockBoard = false;
  updateScoreboard();
  setMessage("Find all the pairs!");
  renderBoard();
}

resetBtn.addEventListener("click", resetGame);
resetGame();
