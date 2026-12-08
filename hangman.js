// Hangman — words are themed around things on Twisha's site.
const WORDS = [
  { word: "twisha", hint: "The name on this website" },
  { word: "piano", hint: "Her main instrument" },
  { word: "climate", hint: "Global ___ Crisis" },
  { word: "biotechnology", hint: "The field she’s most interested in" },
  { word: "taekwondo", hint: "She earned a black belt in it" },
  { word: "beach", hint: "Favorite place for cleanups" },
  { word: "genomics", hint: "The kind of data her machine learning project uses" },
  { word: "volunteering", hint: "A favorite hobby" },
  { word: "producer", hint: "She’s the music ___ of her own debut EP" },
  { word: "sustainability", hint: "What Global Climate Crisis promotes" },
];
const MAX_WRONG = 6;
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const wordEl = document.getElementById("word");
const hintEl = document.getElementById("hint");
const messageEl = document.getElementById("message");
const livesEl = document.getElementById("lives");
const keyboardEl = document.getElementById("keyboard");
const againBtn = document.getElementById("again");
const parts = document.querySelectorAll(".part");

let answer, guessed, wrong, over;

// Build the on-screen keyboard
ROWS.forEach(row => {
  const rowEl = document.createElement("div");
  rowEl.className = "row";
  [...row].forEach(letter => {
    const b = document.createElement("button");
    b.className = "key";
    b.textContent = letter;
    b.dataset.letter = letter;
    b.addEventListener("click", () => guess(letter));
    rowEl.appendChild(b);
  });
  keyboardEl.appendChild(rowEl);
});

function newGame() {
  const pick = WORDS[Math.floor(Math.random() * WORDS.length)];
  // Avoid repeating the same word twice in a row
  answer = pick.word === answer ? WORDS[(WORDS.indexOf(pick) + 1) % WORDS.length] : pick;
  guessed = new Set();
  wrong = 0;
  over = false;

  hintEl.textContent = "Hint: " + answer.hint;
  messageEl.textContent = "Pick a letter, or type one on your keyboard.";
  messageEl.className = "message";
  againBtn.hidden = true;
  parts.forEach(p => p.classList.remove("show"));
  keyboardEl.querySelectorAll(".key").forEach(k => {
    k.disabled = false;
    k.classList.remove("hit", "miss");
  });
  render();
}

function render() {
  wordEl.innerHTML = [...answer.word]
    .map(ch => `<span class="slot${guessed.has(ch) ? " filled" : ""}">${guessed.has(ch) ? ch : ""}</span>`)
    .join("");
  livesEl.textContent = "♥".repeat(MAX_WRONG - wrong) + "♡".repeat(wrong);
}

function guess(letter) {
  if (over || guessed.has(letter)) return;
  guessed.add(letter);

  const key = keyboardEl.querySelector(`[data-letter="${letter}"]`);
  key.disabled = true;

  if (answer.word.includes(letter)) {
    key.classList.add("hit");
  } else {
    key.classList.add("miss");
    parts[wrong].classList.add("show");
    wrong++;
  }
  render();

  if ([...answer.word].every(ch => guessed.has(ch))) {
    end(true);
  } else if (wrong >= MAX_WRONG) {
    end(false);
  }
}

function end(won) {
  over = true;
  messageEl.textContent = won
    ? "🎉 You got it! Nice work."
    : `So close! The word was “${answer.word}”.`;
  messageEl.className = "message " + (won ? "win" : "lose");
  if (!won) guessed = new Set(answer.word); // reveal the answer
  render();
  keyboardEl.querySelectorAll(".key").forEach(k => (k.disabled = true));
  againBtn.hidden = false;
  againBtn.focus();
}

document.addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (/^[a-z]$/.test(k)) guess(k);
  else if (k === "enter" && over) newGame();
});
againBtn.addEventListener("click", newGame);

newGame();
