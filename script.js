class MathGameApp {
    constructor() {
        this.currentScreen = 'home-screen';
        this.difficulty = 'easy';
        this.difficultySettings = {
            easy: { min: 1, max: 5 },
            medium: { min: 1, max: 8 },
            hard: { min: 1, max: 12 }
        };
        
        this.flashCards = [];
        this.currentCardIndex = 0;
        this.correctAnswers = 0;
        this.gamePlaysRemaining = 0;
        
        this.gameState = {
            bird: { x: 100, y: 200, velocity: 0, size: 25 },
            pipes: [],
            score: 0,
            gameRunning: false,
            gravity: 0.3,
            jumpForce: -6,
            pipeSpeed: 1.2,
            pipeWidth: 40,
            pipeGap: 200,
            gameStartTime: 0,
            gracePeriod: 3000
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.generateMultiplicationChart();
        this.updateGameButton();
        this.playBackgroundMusic();
    }
    
    bindEvents() {
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.generateMultiplicationChart();
        });
        
        document.getElementById('chart-btn').addEventListener('click', () => this.showScreen('chart-screen'));
        document.getElementById('challenge-btn').addEventListener('click', () => this.startFlashCardChallenge());
        document.getElementById('game-btn').addEventListener('click', () => this.showScreen('game-screen'));
        
        document.getElementById('back-from-chart').addEventListener('click', () => this.showScreen('home-screen'));
        document.getElementById('back-from-flashcard').addEventListener('click', () => this.showScreen('home-screen'));
        document.getElementById('back-from-game').addEventListener('click', () => this.showScreen('home-screen'));
        
        document.getElementById('submit-answer').addEventListener('click', () => this.submitAnswer());
        document.getElementById('answer').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitAnswer();
        });
        
        document.getElementById('play-reward-game').addEventListener('click', () => this.showScreen('game-screen'));
        
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        document.getElementById('play-again').addEventListener('click', () => this.startGame());
        
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.gameState.gameRunning) {
                e.preventDefault();
                this.jump();
            }
        });
        
        document.getElementById('game-canvas').addEventListener('click', () => {
            if (this.gameState.gameRunning) this.jump();
        });
    }
    
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;
        
        this.playSound('click');
    }
    
    generateMultiplicationChart() {
        const container = document.getElementById('multiplication-chart');
        const settings = this.difficultySettings[this.difficulty];
        
        let html = '<table class="chart-table"><thead><tr><th>×</th>';
        for (let i = settings.min; i <= settings.max; i++) {
            html += `<th>${i}</th>`;
        }
        html += '</tr></thead><tbody>';
        
        for (let i = settings.min; i <= settings.max; i++) {
            html += `<tr><th>${i}</th>`;
            for (let j = settings.min; j <= settings.max; j++) {
                html += `<td>${i * j}</td>`;
            }
            html += '</tr>';
        }
        html += '</tbody></table>';
        
        container.innerHTML = html;
        
        setTimeout(() => {
            document.querySelectorAll('.chart-table td').forEach((cell, index) => {
                setTimeout(() => {
                    cell.style.animation = 'fadeIn 0.3s ease-in';
                }, index * 50);
            });
        }, 100);
    }
    
    startFlashCardChallenge() {
        this.generateFlashCards();
        this.currentCardIndex = 0;
        this.correctAnswers = 0;
        this.showScreen('flashcard-screen');
        this.showNextCard();
        
        document.getElementById('challenge-complete').classList.add('hidden');
        document.querySelector('.flashcard-container').classList.remove('hidden');
    }
    
    generateFlashCards() {
        this.flashCards = [];
        const settings = this.difficultySettings[this.difficulty];
        
        while (this.flashCards.length < 10) {
            const a = Math.floor(Math.random() * (settings.max - settings.min + 1)) + settings.min;
            const b = Math.floor(Math.random() * (settings.max - settings.min + 1)) + settings.min;
            const question = `${a} × ${b}`;
            
            if (!this.flashCards.find(card => card.question === question)) {
                this.flashCards.push({
                    question: question,
                    answer: a * b
                });
            }
        }
    }
    
    showNextCard() {
        if (this.currentCardIndex >= this.flashCards.length) {
            this.completeChallenge();
            return;
        }
        
        const card = this.flashCards[this.currentCardIndex];
        document.getElementById('question').textContent = `${card.question} = ?`;
        document.getElementById('answer').value = '';
        document.getElementById('feedback').textContent = '';
        document.getElementById('feedback').className = 'feedback';
        document.getElementById('current-card').textContent = this.currentCardIndex + 1;
        document.getElementById('total-cards').textContent = this.flashCards.length;
        
        document.getElementById('answer').focus();
        
        document.querySelector('.flashcard').style.animation = 'none';
        setTimeout(() => {
            document.querySelector('.flashcard').style.animation = 'cardFlip 0.5s ease-in-out';
        }, 10);
    }
    
    submitAnswer() {
        const userAnswer = parseInt(document.getElementById('answer').value);
        const correctAnswer = this.flashCards[this.currentCardIndex].answer;
        const feedback = document.getElementById('feedback');
        
        if (userAnswer === correctAnswer) {
            feedback.textContent = '🎉 Correct! Great job!';
            feedback.className = 'feedback correct';
            this.correctAnswers++;
            this.playSound('correct');
            
            setTimeout(() => {
                this.currentCardIndex++;
                this.showNextCard();
            }, 1500);
        } else {
            feedback.textContent = `❌ Try again! The answer is ${correctAnswer}`;
            feedback.className = 'feedback incorrect';
            this.playSound('incorrect');
            
            setTimeout(() => {
                this.currentCardIndex++;
                this.showNextCard();
            }, 2500);
        }
    }
    
    completeChallenge() {
        const percentage = (this.correctAnswers / this.flashCards.length) * 100;
        
        document.querySelector('.flashcard-container').classList.add('hidden');
        document.getElementById('challenge-complete').classList.remove('hidden');
        
        if (percentage >= 70) {
            this.gamePlaysRemaining += 3;
            this.updateGameButton();
            this.playSound('success');
            this.showConfetti();
        } else {
            document.getElementById('challenge-complete').innerHTML = `
                <h3>😊 Keep Practicing! 😊</h3>
                <p>You got ${this.correctAnswers} out of ${this.flashCards.length} correct.</p>
                <p>Try again to earn Flappy Bird games!</p>
                <button id="try-again" onclick="app.startFlashCardChallenge()">Try Again</button>
            `;
        }
    }
    
    updateGameButton() {
        const gameBtn = document.getElementById('game-btn');
        const playsLeft = document.querySelector('.plays-left');
        
        if (this.gamePlaysRemaining > 0) {
            gameBtn.disabled = false;
            playsLeft.textContent = `${this.gamePlaysRemaining} plays left`;
        } else {
            gameBtn.disabled = true;
            playsLeft.textContent = '0 plays left';
        }
        
        document.getElementById('games-remaining').textContent = `Games left: ${this.gamePlaysRemaining}`;
    }
    
    startGame() {
        if (this.gamePlaysRemaining <= 0) return;
        
        const canvas = document.getElementById('game-canvas');
        this.ctx = canvas.getContext('2d');
        
        this.resetGame();
        this.gameState.gameRunning = true;
        this.gameState.gameStartTime = Date.now();
        document.getElementById('start-game').style.display = 'none';
        document.getElementById('game-over').classList.add('hidden');
        
        this.gameLoop();
    }
    
    resetGame() {
        this.gameState.bird = { x: 100, y: 200, velocity: 0, size: 30 };
        this.gameState.pipes = [];
        this.gameState.score = 0;
        this.gameState.gameStartTime = 0;
        document.getElementById('game-score').textContent = `Score: ${this.gameState.score}`;
    }
    
    gameLoop() {
        if (!this.gameState.gameRunning) return;
        
        this.updateGame();
        this.drawGame();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    updateGame() {
        const timeSinceStart = Date.now() - this.gameState.gameStartTime;
        const graceActive = timeSinceStart < this.gameState.gracePeriod;
        
        if (!graceActive) {
            this.gameState.bird.velocity += this.gameState.gravity;
        } else {
            this.gameState.bird.velocity = Math.max(this.gameState.bird.velocity, -2);
        }
        
        this.gameState.bird.y += this.gameState.bird.velocity;
        
        const canvas = document.getElementById('game-canvas');
        
        if (this.gameState.bird.y - this.gameState.bird.size <= 0) {
            this.gameState.bird.y = this.gameState.bird.size;
            this.gameState.bird.velocity = Math.abs(this.gameState.bird.velocity) * 0.5;
        }
        
        if (this.gameState.bird.y + this.gameState.bird.size >= canvas.height) {
            this.gameState.bird.y = canvas.height - this.gameState.bird.size;
            this.gameState.bird.velocity = -Math.abs(this.gameState.bird.velocity) * 0.5;
        }
        
        if (!graceActive && (this.gameState.pipes.length === 0 || this.gameState.pipes[this.gameState.pipes.length - 1].x < 450)) {
            this.addPipe();
        }
        
        this.gameState.pipes.forEach(pipe => {
            pipe.x -= this.gameState.pipeSpeed;
        });
        
        this.gameState.pipes = this.gameState.pipes.filter(pipe => pipe.x > -this.gameState.pipeWidth);
        
        this.gameState.pipes.forEach(pipe => {
            if (pipe.x + this.gameState.pipeWidth < this.gameState.bird.x && !pipe.scored) {
                this.gameState.score++;
                pipe.scored = true;
                document.getElementById('game-score').textContent = `Score: ${this.gameState.score}`;
                this.playSound('score');
            }
        });
        
        if (this.checkCollision()) {
            this.endGame();
        }
    }
    
    addPipe() {
        const minHeight = 80;
        const maxHeight = 180;
        const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        
        this.gameState.pipes.push({
            x: 800,
            topHeight: topHeight,
            bottomY: topHeight + this.gameState.pipeGap,
            scored: false
        });
    }
    
    drawGame() {
        const canvas = document.getElementById('game-canvas');
        this.ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(this.gameState.bird.x, this.gameState.bird.y, this.gameState.bird.size, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#FF6B6B';
        this.ctx.beginPath();
        this.ctx.arc(this.gameState.bird.x + 10, this.gameState.bird.y - 5, 8, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#32CD32';
        this.gameState.pipes.forEach(pipe => {
            this.ctx.fillRect(pipe.x, 0, this.gameState.pipeWidth, pipe.topHeight);
            this.ctx.fillRect(pipe.x, pipe.bottomY, this.gameState.pipeWidth, canvas.height - pipe.bottomY);
        });
        
        for (let i = 0; i < canvas.width; i += 50) {
            this.ctx.fillStyle = '#87CEEB';
            this.ctx.beginPath();
            this.ctx.arc(i, Math.sin(Date.now() / 1000 + i / 100) * 10 + 50, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    jump() {
        this.gameState.bird.velocity = this.gameState.jumpForce;
        this.playSound('jump');
    }
    
    checkCollision() {
        const bird = this.gameState.bird;
        
        return this.gameState.pipes.some(pipe => {
            const birdLeft = bird.x - bird.size;
            const birdRight = bird.x + bird.size;
            const birdTop = bird.y - bird.size;
            const birdBottom = bird.y + bird.size;
            
            const pipeLeft = pipe.x;
            const pipeRight = pipe.x + this.gameState.pipeWidth;
            
            if (birdRight > pipeLeft && birdLeft < pipeRight) {
                return birdTop < pipe.topHeight || birdBottom > pipe.bottomY;
            }
            return false;
        });
    }
    
    endGame() {
        this.gameState.gameRunning = false;
        this.gamePlaysRemaining--;
        this.updateGameButton();
        
        document.getElementById('final-score').textContent = this.gameState.score;
        document.getElementById('game-over').classList.remove('hidden');
        document.getElementById('start-game').style.display = 'block';
        
        this.playSound('gameOver');
        
        if (this.gamePlaysRemaining <= 0) {
            setTimeout(() => {
                this.showScreen('home-screen');
            }, 3000);
        }
    }
    
    playSound(type) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        const frequencies = {
            click: 800,
            correct: [523, 659, 784],
            incorrect: [300, 250, 200],
            success: [523, 659, 784, 1047],
            jump: 400,
            score: 1000,
            gameOver: [400, 300, 200, 100]
        };
        
        if (Array.isArray(frequencies[type])) {
            frequencies[type].forEach((freq, index) => {
                setTimeout(() => {
                    const osc = audioContext.createOscillator();
                    const gain = audioContext.createGain();
                    osc.connect(gain);
                    gain.connect(audioContext.destination);
                    
                    osc.frequency.setValueAtTime(freq, audioContext.currentTime);
                    osc.type = 'sine';
                    gain.gain.setValueAtTime(0.1, audioContext.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
                    
                    osc.start(audioContext.currentTime);
                    osc.stop(audioContext.currentTime + 0.3);
                }, index * 150);
            });
        } else {
            oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
            oscillator.type = type === 'jump' ? 'square' : 'sine';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        }
    }
    
    playBackgroundMusic() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [523, 587, 659, 698, 784, 880, 988, 1047];
        
        const playNote = () => {
            if (Math.random() < 0.1) {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                const frequency = notes[Math.floor(Math.random() * notes.length)];
                oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.02, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 1);
            }
            setTimeout(playNote, 2000 + Math.random() * 3000);
        };
        
        setTimeout(playNote, 1000);
    }
    
    showConfetti() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                    position: fixed;
                    top: -10px;
                    left: ${Math.random() * 100}%;
                    width: 10px;
                    height: 10px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    z-index: 10000;
                    animation: confetti-fall 3s ease-out forwards;
                    pointer-events: none;
                `;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, 3000);
            }, i * 50);
        }
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes confetti-fall {
                to {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

const app = new MathGameApp();