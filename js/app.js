function between(min, max) {
  return Math.floor(
    Math.random() * (max - min) + min
  )
}

$(document).ready(async () => {
  const WORD_LENGTH = 3;
  const MAX_GUESSES = 6;

  let targetWord = '';
  let currentGuess = '';
  let currentRow = 0;
  let validWords = [];
  let gameOver = false;

  const buildGrid = (rows, cols) => {
    const grid = $('#wdl-grid');
    grid.css('grid-template-columns', `repeat(${cols}, 1fr)`);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cell = $(`<div class="cell" data-row="${row}" data-col="${col}">`);
        grid.append(cell);
      }
    }
  };

  const getWords = async () => {
    const response = await fetch('/words.txt');
    const text = await response.text();
    return text.trim().split('\n').filter(w => w.length === WORD_LENGTH).map(w => w.toLowerCase());
  };

  const getCell = (row, col) => $(`.cell[data-row="${row}"][data-col="${col}"]`);

  const updateGrid = () => {
    for (let i = 0; i < WORD_LENGTH; i++) {
      const cell = getCell(currentRow, i);
      cell.text(currentGuess[i] || '');
    }
  };

  const shake = () => {
    const grid = $('#wdl-grid');
    grid.addClass('shake');
    setTimeout(() => grid.removeClass('shake'), 500);
  };

  const getLetterStates = (guess, target) => {
    const states = Array(WORD_LENGTH).fill('absent');
    const targetArr = target.split('');
    const guessArr = guess.split('');

    for (let i = 0; i < WORD_LENGTH; i++) {
      if (guessArr[i] === targetArr[i]) {
        states[i] = 'correct';
        targetArr[i] = null;
      }
    }

    for (let i = 0; i < WORD_LENGTH; i++) {
      if (states[i] === 'correct') continue;
      const idx = targetArr.indexOf(guessArr[i]);
      if (idx !== -1) {
        states[i] = 'present';
        targetArr[idx] = null;
      }
    }

    return states;
  };

  const showWin = () => {
    gameOver = true;
    const overlay = $('<div class="win-overlay"><div class="win-box"><h2>You Won!</h2><p>Word: ' + targetWord.toUpperCase() + '</p><button id="new-game">New Game</button></div></div>');
    $('body').append(overlay);
    $('#new-game').on('click', () => location.reload());
  };

  const showLose = () => {
    gameOver = true;
    const overlay = $('<div class="win-overlay"><div class="win-box"><h2>Game Over!</h2><p>Word: ' + targetWord.toUpperCase() + '</p><button id="new-game">New Game</button></div></div>');
    $('body').append(overlay);
    $('#new-game').on('click', () => location.reload());
  };

  const submitGuess = () => {
    if (currentGuess.length !== WORD_LENGTH) return;

    if (!validWords.includes(currentGuess)) {
      shake();
      return;
    }

    const states = getLetterStates(currentGuess, targetWord);
    for (let i = 0; i < WORD_LENGTH; i++) {
      const cell = getCell(currentRow, i);
      const state = states[i];
      cell.removeClass('correct present absent');
      if (state === 'correct') {
        cell.addClass('correct');
      } else if (state === 'present') {
        cell.addClass('present');
      } else {
        cell.addClass('absent');
      }
    }

    if (currentGuess === targetWord) {
      setTimeout(showWin, 300);
    } else if (currentRow >= MAX_GUESSES - 1) {
      setTimeout(showLose, 300);
    }

    currentRow++;
    currentGuess = '';
  };

  const handleKey = (e) => {
    if (gameOver || currentRow >= MAX_GUESSES) return;

    const key = e.key;
    if (key === 'Enter') {
      submitGuess();
    } else if (key === 'Backspace') {
      currentGuess = currentGuess.slice(0, -1);
      updateGrid();
    } else if (/^[a-zA-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
      currentGuess += key.toLowerCase();
      updateGrid();
    }
  };

  validWords = await getWords();
  targetWord = validWords[between(0, validWords.length)];
  console.log('Target:', targetWord);

  buildGrid(MAX_GUESSES, WORD_LENGTH);
  $(document).on('keydown', handleKey);
});

