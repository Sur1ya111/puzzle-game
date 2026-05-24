// ตัวแปรเกม
let gameState = {
    cards: [],
    flipped: [],
    matched: [],
    moves: 0,
    timer: 0,
    gameStarted: false,
    timerInterval: null,
    difficulty: 'medium'
};

// ข้อมูลสถิติ
let statistics = {
    games: []
};

// ข้อมูล Meme ที่จะสร้างรูป (ใช้ Emoji + ข้อความ)
const memeData = [
    { emoji: '🎮', text: 'GAMING' },
    { emoji: '💻', text: 'CODING' },
    { emoji: '🚀', text: 'LAUNCH' },
    { emoji: '⭐', text: 'STAR' },
    { emoji: '🎯', text: 'TARGET' },
    { emoji: '💡', text: 'IDEA' },
    { emoji: '🏆', text: 'WINNER' },
    { emoji: '🔥', text: 'FIRE' },
    { emoji: '✨', text: 'MAGIC' },
    { emoji: '🎨', text: 'CREATE' },
    { emoji: '😎', text: 'AWESOME' },
    { emoji: '🌟', text: 'SHINE' }
];

// กำหนดค่าความยาก
const difficultyConfig = {
    easy: { cols: 4, rows: 4 },
    medium: { cols: 4, rows: 6 },
    hard: { cols: 6, rows: 6 }
};

// สร้างรูป Meme ด้วย Canvas
function createMemeImage(meme) {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');

    // พื้นหลังสี Gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Emoji ด้านบน
    ctx.font = 'bold 60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meme.emoji, canvas.width / 2, 60);

    // ข้อความด้านล่าง
    ctx.font = 'bold 20px Arial';
    ctx.fillStyle = 'white';
    ctx.fillText(meme.text, canvas.width / 2, 150);

    return canvas.toDataURL();
}

// สร้างรูป Meme สำหรับทุก Card
const memeImages = memeData.map(meme => createMemeImage(meme));

// เริ่มต้นระบบ
document.addEventListener('DOMContentLoaded', () => {
    loadStatistics();
    initializeGame();
});

// โหลดสถิติจาก localStorage
function loadStatistics() {
    const saved = localStorage.getItem('puzzleGameStats');
    if (saved) {
        statistics.games = JSON.parse(saved);
    }
}

// บันทึกสถิติลง localStorage
function saveStatistics() {
    localStorage.setItem('puzzleGameStats', JSON.stringify(statistics.games));
}

// เปลี่ยนระดับความยาก
function changeDifficulty() {
    gameState.difficulty = document.getElementById('difficulty').value;
    resetGame();
}

// เริ่มต้นเกม
function initializeGame() {
    const config = difficultyConfig[gameState.difficulty];
    const totalCards = config.cols * config.rows;
    const pairsCount = totalCards / 2;

    // สร้างชุดการ์ด
    gameState.cards = [];
    const selectedMemes = memeImages.slice(0, pairsCount);
    
    // สร้างคู่การ์ด
    selectedMemes.forEach(memeImage => {
        gameState.cards.push(memeImage);
        gameState.cards.push(memeImage);
    });

    // สลับลำดับการ์ด
    shuffleCards();

    // วาดบอร์ด
    drawBoard(config.cols);
}

// สลับลำดับการ์ด (Fisher-Yates shuffle)
function shuffleCards() {
    for (let i = gameState.cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [gameState.cards[i], gameState.cards[j]] = [gameState.cards[j], gameState.cards[i]];
    }
}

// วาดบอร์ดเกม
function drawBoard(cols) {
    const gameBoard = document.getElementById('gameBoard');
    gameBoard.innerHTML = '';
    gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    gameState.cards.forEach((card, index) => {
        const cardElement = document.createElement('button');
        cardElement.className = 'memory-card';
        cardElement.dataset.index = index;
        cardElement.dataset.image = card;
        cardElement.textContent = '?';
        cardElement.onclick = () => flipCard(index);
        gameBoard.appendChild(cardElement);
    });
}

// พลิกการ์ด
function flipCard(index) {
    if (!gameState.gameStarted) {
        startTimer();
        gameState.gameStarted = true;
    }

    const card = document.querySelector(`[data-index="${index}"]`);
    
    // ตรวจสอบว่าการ์ดนี้ถูกพลิกแล้วหรือไม่
    if (gameState.flipped.includes(index) || gameState.matched.includes(index)) {
        return;
    }

    // ถ้ามีการ์ด 2 ใบพลิกแล้ว ให้ยุติการทำงาน
    if (gameState.flipped.length >= 2) {
        return;
    }

    // พลิกการ์ด
    gameState.flipped.push(index);
    card.classList.add('flipped');

    // แสดงรูป
    const img = document.createElement('img');
    img.src = card.dataset.image;
    img.style.width = '80%';
    img.style.height = '80%';
    img.style.objectFit = 'contain';
    card.textContent = '';
    card.appendChild(img);

    // ถ้ามีการ์ด 2 ใบพลิกแล้ว
    if (gameState.flipped.length === 2) {
        gameState.moves++;
        document.getElementById('moves').textContent = gameState.moves;

        // ตรวจสอบว่าตรงกันหรือไม่
        const firstCardImage = document.querySelector(`[data-index="${gameState.flipped[0]}"]`).dataset.image;
        const secondCardImage = document.querySelector(`[data-index="${gameState.flipped[1]}"]`).dataset.image;

        if (firstCardImage === secondCardImage) {
            // ตรงกัน
            setTimeout(() => {
                gameState.matched.push(gameState.flipped[0]);
                gameState.matched.push(gameState.flipped[1]);

                document.querySelector(`[data-index="${gameState.flipped[0]}"]`).classList.add('matched');
                document.querySelector(`[data-index="${gameState.flipped[1]}"]`).classList.add('matched');

                gameState.flipped = [];

                // ตรวจสอบว่าจบเกมหรือไม่
                if (gameState.matched.length === gameState.cards.length) {
                    finishGame();
                }
            }, 500);
        } else {
            // ไม่ตรงกัน
            setTimeout(() => {
                const card1 = document.querySelector(`[data-index="${gameState.flipped[0]}"]`);
                const card2 = document.querySelector(`[data-index="${gameState.flipped[1]}"]`);
                
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                card1.textContent = '?';
                card2.textContent = '?';

                gameState.flipped = [];
            }, 1000);
        }
    }
}

// เริ่มจับเวลา
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        document.getElementById('timer').textContent = gameState.timer;
    }, 1000);
}

// หยุดจับเวลา
function stopTimer() {
    clearInterval(gameState.timerInterval);
}

// จบเกม
function finishGame() {
    stopTimer();

    // บันทึกสถิติ
    const gameRecord = {
        difficulty: gameState.difficulty,
        moves: gameState.moves,
        time: gameState.timer,
        date: new Date().toLocaleString('th-TH'),
        cardsCount: gameState.cards.length
    };

    statistics.games.push(gameRecord);
    saveStatistics();

    // แสดง Modal ชัยชนะ
    showWinModal(gameRecord);
}

// แสดง Modal ชัยชนะ
function showWinModal(gameRecord) {
    const winStats = document.getElementById('winStats');
    winStats.innerHTML = `
        <p><strong>ยินดีด้วยที่ชนะเกม!</strong></p>
        <p>⏱️ เวลา: ${gameRecord.time} วินาที</p>
        <p>🔢 จำนวนครั้ง: ${gameRecord.moves} ครั้ง</p>
        <p>⚡ ระดับความยาก: ${
            gameRecord.difficulty === 'easy' ? 'ง่าย' : 
            gameRecord.difficulty === 'medium' ? 'ปานกลาง' : 'ยาก'
        }</p>
    `;
    document.getElementById('winModal').style.display = 'flex';
}

// ปิด Modal ชัยชนะ
function closeWin() {
    document.getElementById('winModal').style.display = 'none';
}

// เริ่มเกมใหม่
function startGame() {
    resetGame();
    closeWin();
}

// รีเซ็ตเกม
function resetGame() {
    stopTimer();
    gameState = {
        cards: [],
        flipped: [],
        matched: [],
        moves: 0,
        timer: 0,
        gameStarted: false,
        timerInterval: null,
        difficulty: gameState.difficulty
    };

    document.getElementById('timer').textContent = '0';
    document.getElementById('moves').textContent = '0';

    initializeGame();
}

// แสดงสถิติ
function showStats() {
    const statsContent = document.getElementById('statsContent');

    if (statistics.games.length === 0) {
        statsContent.innerHTML = '<p style="text-align: center; color: #999;">ยังไม่มีการเล่นเกมใด ๆ</p>';
    } else {
        let html = '';

        // เรียงลำดับตามเวลาจากมากไปน้อย
        const sortedByTime = [...statistics.games].sort((a, b) => a.time - b.time);
        const sortedByMoves = [...statistics.games].sort((a, b) => a.moves - b.moves);

        html += '<h3 style="color: #667eea; margin-bottom: 15px;">🏃 ผลที่ดีที่สุด 5 เกม (ตามเวลา)</h3>';
        sortedByTime.slice(0, 5).forEach((game, index) => {
            html += `
                <div class="stat-record">
                    <strong>🥇 ครั้งที่ ${index + 1}</strong>
                    <div>
                        ⏱️ ${game.time}s | 🔢 ${game.moves} ครั้ง | 
                        ${game.difficulty === 'easy' ? '🟢 ง่าย' : 
                          game.difficulty === 'medium' ? '🟡 ปานกลาง' : '🔴 ยาก'} | 
                        📅 ${game.date}
                    </div>
                </div>
            `;
        });

        html += '<h3 style="color: #667eea; margin: 20px 0 15px 0;">📊 สถิติทั่วไป</h3>';
        const totalGames = statistics.games.length;
        const averageTime = Math.round(statistics.games.reduce((sum, game) => sum + game.time, 0) / totalGames);
        const averageMoves = Math.round(statistics.games.reduce((sum, game) => sum + game.moves, 0) / totalGames);
        const bestTime = sortedByTime[0];
        const mostEfficient = sortedByMoves[0];

        html += `
            <div class="stat-record">
                <strong>📈 จำนวนเกมที่เล่น:</strong> <span>${totalGames}</span>
            </div>
            <div class="stat-record">
                <strong>⏱️ เวลาเฉลี่ย:</strong> <span>${averageTime} วินาที</span>
            </div>
            <div class="stat-record">
                <strong>🔢 จำนวนครั้งเฉลี่ย:</strong> <span>${averageMoves} ครั้ง</span>
            </div>
            <div class="stat-record">
                <strong>⚡ เวลาที่ดีที่สุด:</strong> <span>${bestTime.time} วินาที (${bestTime.moves} ครั้ง)</span>
            </div>
            <div class="stat-record">
                <strong>🎯 ประสิทธิภาพที่ดีที่สุด:</strong> <span>${mostEfficient.moves} ครั้ง (${mostEfficient.time} วินาที)</span>
            </div>
        `;

        statsContent.innerHTML = html;
    }

    document.getElementById('statsModal').style.display = 'flex';
}

// ปิด Modal สถิติ
function closeStats() {
    document.getElementById('statsModal').style.display = 'none';
}

// ปิด Modal เมื่อคลิกนอก
window.onclick = function(event) {
    const statsModal = document.getElementById('statsModal');
    const winModal = document.getElementById('winModal');

    if (event.target === statsModal) {
        statsModal.style.display = 'none';
    }
    if (event.target === winModal) {
        winModal.style.display = 'none';
    }
}