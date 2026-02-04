// Words in Namtrik with their Spanish meanings
const wordsData = [
    { namtrik: "NAMOI", spanish: "Nuestra gente" },
    { namtrik: "NAKITRAK", spanish: "Cocina" },
    { namtrik: "NAKI", spanish: "Candela" },
    { namtrik: "NAKIS", spanish: "Humo" },
    { namtrik: "NIMPASR", spanish: "Madre Tierra" },
    { namtrik: "PELA", spanish: "Mal" },
    { namtrik: "PENIP", spanish: "Comprar" },
    { namtrik: "ANI", spanish: "Uno" }, // Adjusted based on search results/short words
    { namtrik: "PEK", spanish: "Otro" }
];

const gridSize = 12;
const words = wordsData.map(w => w.namtrik);
let grid = [];
let foundWords = new Set();
let isSelecting = false;
let selectionStart = null;
let currentSelection = [];

const gridElement = document.getElementById('grid');
const wordListElement = document.getElementById('word-list');
const messageElement = document.getElementById('message');
const resetBtn = document.getElementById('reset-btn');

function initGame() {
    foundWords.clear();
    messageElement.classList.add('hidden');
    renderWordList();
    generateGrid();
    renderGrid();
}

function renderWordList() {
    wordListElement.innerHTML = '';
    wordsData.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.namtrik} (${item.spanish})`;
        li.dataset.word = item.namtrik;
        wordListElement.appendChild(li);
    });
}

function generateGrid() {
    // Initialize empty grid
    grid = Array(gridSize).fill().map(() => Array(gridSize).fill(''));

    // Place words
    const sortedWords = [...words].sort((a, b) => b.length - a.length); // Place long words first
    
    for (const word of sortedWords) {
        placeWord(word);
    }

    // Fill empty spaces with random letters
    const letters = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if (grid[r][c] === '') {
                grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
            }
        }
    }
}

function placeWord(word) {
    let placed = false;
    let attempts = 0;
    const directions = [
        [0, 1],   // Horizontal
        [1, 0],   // Vertical
        [1, 1],   // Diagonal down-right
        [-1, 1]   // Diagonal up-right
    ];

    while (!placed && attempts < 100) {
        const dir = directions[Math.floor(Math.random() * directions.length)];
        const startRow = Math.floor(Math.random() * gridSize);
        const startCol = Math.floor(Math.random() * gridSize);

        if (canPlace(word, startRow, startCol, dir)) {
            for (let i = 0; i < word.length; i++) {
                grid[startRow + i * dir[0]][startCol + i * dir[1]] = word[i];
            }
            placed = true;
        }
        attempts++;
    }
    
    if (!placed) {
        console.warn(`Could not place word: ${word}`);
    }
}

function canPlace(word, row, col, dir) {
    if (row + (word.length - 1) * dir[0] >= gridSize || row + (word.length - 1) * dir[0] < 0) return false;
    if (col + (word.length - 1) * dir[1] >= gridSize || col + (word.length - 1) * dir[1] < 0) return false;

    for (let i = 0; i < word.length; i++) {
        const cell = grid[row + i * dir[0]][col + i * dir[1]];
        if (cell !== '' && cell !== word[i]) {
            return false;
        }
    }
    return true;
}

function renderGrid() {
    gridElement.innerHTML = '';
    gridElement.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;

    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.textContent = grid[r][c];
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // Mouse events
            cell.addEventListener('mousedown', handleStart);
            cell.addEventListener('mouseenter', handleMove);
            
            // Touch events
            cell.addEventListener('touchstart', (e) => {
                e.preventDefault(); // Prevent scrolling
                handleStart(e);
            }, { passive: false });
            
            gridElement.appendChild(cell);
        }
    }
}

// Global Event Listeners for ending selection
window.addEventListener('mouseup', handleEnd);
gridElement.addEventListener('touchmove', handleTouchMove, { passive: false });
window.addEventListener('touchend', handleEnd);

function handleStart(e) {
    isSelecting = true;
    const target = e.target.closest('.cell');
    if (!target) return;
    
    selectionStart = {
        row: parseInt(target.dataset.row),
        col: parseInt(target.dataset.col)
    };
    updateSelection(target);
}

function handleMove(e) {
    if (!isSelecting) return;
    updateSelection(e.target);
}

function handleTouchMove(e) {
    if (!isSelecting) return;
    e.preventDefault();
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (target && target.classList.contains('cell')) {
        updateSelection(target);
    }
}

function updateSelection(endTarget) {
    if (!selectionStart || !endTarget.classList.contains('cell')) return;

    // Clear previous temporary selection visual
    document.querySelectorAll('.cell.selected').forEach(el => el.classList.remove('selected'));
    currentSelection = [];

    const endRow = parseInt(endTarget.dataset.row);
    const endCol = parseInt(endTarget.dataset.col);

    const dRow = endRow - selectionStart.row;
    const dCol = endCol - selectionStart.col;

    // Check if valid line (horizontal, vertical, diagonal)
    if (dRow === 0 || dCol === 0 || Math.abs(dRow) === Math.abs(dCol)) {
        const steps = Math.max(Math.abs(dRow), Math.abs(dCol));
        const stepRow = steps === 0 ? 0 : dRow / steps;
        const stepCol = steps === 0 ? 0 : dCol / steps;

        for (let i = 0; i <= steps; i++) {
            const r = selectionStart.row + i * stepRow;
            const c = selectionStart.col + i * stepCol;
            const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
            if (cell) {
                cell.classList.add('selected');
                currentSelection.push(cell);
            }
        }
    }
}

function handleEnd() {
    if (!isSelecting) return;
    isSelecting = false;

    // Construct the word
    const selectedWord = currentSelection.map(cell => cell.textContent).join('');
    const reversedWord = selectedWord.split('').reverse().join('');

    if (words.includes(selectedWord) && !foundWords.has(selectedWord)) {
        markAsFound(selectedWord);
    } else if (words.includes(reversedWord) && !foundWords.has(reversedWord)) {
        markAsFound(reversedWord);
    }

    // Clear selection visual
    document.querySelectorAll('.cell.selected').forEach(el => el.classList.remove('selected'));
    currentSelection = [];
    selectionStart = null;
}

function markAsFound(word) {
    foundWords.add(word);
    
    // Highlight on grid permanently
    // We need to find where this word is on the grid to mark it 'found'
    // Since we just selected it, we can use 'currentSelection' BEFORE we clear it in handleEnd
    // But since handleEnd clears it, we'll iterate the grid to find the word instances or just rely on the user having just selected it.
    // Actually, currentSelection contains the cells we just highlighted.
    
    currentSelection.forEach(cell => cell.classList.add('found'));

    // Strike through in list
    const listItems = document.querySelectorAll('#word-list li');
    listItems.forEach(li => {
        if (li.dataset.word === word) {
            li.classList.add('found');
        }
    });

    checkWin();
}

function checkWin() {
    if (foundWords.size === words.length) {
        messageElement.classList.remove('hidden');
        // Simple confetti or celebration effect could go here
    }
}

resetBtn.addEventListener('click', initGame);

// Start
initGame();
