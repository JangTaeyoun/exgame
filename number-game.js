class NumberGame {
    constructor() {
        this.targetNumber = 0;
        this.attempts = 0;
        this.history = [];
        this.bestScore = localStorage.getItem('numberGameBest') || null;
        
        this.guessInput = document.getElementById('guessInput');
        this.guessBtn = document.getElementById('guessBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.messageDiv = document.getElementById('message');
        this.attemptsSpan = document.getElementById('attempts');
        this.bestScoreSpan = document.getElementById('bestScore');
        this.historyList = document.getElementById('historyList');
        
        this.init();
    }
    
    init() {
        this.startNewGame();
        this.updateBestScore();
        
        this.guessBtn.addEventListener('click', () => this.makeGuess());
        this.resetBtn.addEventListener('click', () => this.startNewGame());
        this.guessInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.makeGuess();
        });
    }
    
    startNewGame() {
        this.targetNumber = Math.floor(Math.random() * 100) + 1;
        this.attempts = 0;
        this.history = [];
        this.attemptsSpan.textContent = '0';
        this.messageDiv.innerHTML = '';
        this.historyList.innerHTML = '';
        this.guessInput.value = '';
        this.guessInput.focus();
        this.guessInput.disabled = false;
        this.guessBtn.disabled = false;
    }
    
    makeGuess() {
        const guess = parseInt(this.guessInput.value);
        
        if (!guess || guess < 1 || guess > 100) {
            this.showMessage('1부터 100 사이의 숫자를 입력해주세요!', 'error');
            return;
        }
        
        if (this.history.includes(guess)) {
            this.showMessage('이미 시도한 숫자입니다!', 'error');
            return;
        }
        
        this.attempts++;
        this.history.push(guess);
        this.attemptsSpan.textContent = this.attempts;
        this.updateHistory(guess);
        
        if (guess === this.targetNumber) {
            this.showMessage(`🎉 정답입니다! ${this.attempts}번 만에 맞추셨네요!`, 'success');
            this.guessInput.disabled = true;
            this.guessBtn.disabled = true;
            this.updateBestScore();
        } else if (guess < this.targetNumber) {
            this.showMessage('⬆️ UP! 더 큰 숫자입니다.', 'info');
        } else {
            this.showMessage('⬇️ DOWN! 더 작은 숫자입니다.', 'info');
        }
        
        this.guessInput.value = '';
        this.guessInput.focus();
    }
    
    updateHistory(guess) {
        const span = document.createElement('span');
        span.style.cssText = `
            display: inline-block;
            padding: 0.5rem 1rem;
            background: ${guess === this.targetNumber ? '#c6f6d5' : '#e2e8f0'};
            border-radius: 8px;
            font-weight: 600;
        `;
        span.textContent = guess;
        this.historyList.appendChild(span);
    }
    
    showMessage(text, type) {
        this.messageDiv.className = `message ${type}`;
        this.messageDiv.textContent = text;
        
        // 게임 성공 시 랭킹 등록 제안
        if (type === 'success' && this.guessInput.disabled) {
            setTimeout(() => {
                this.promptSaveRanking();
            }, 1500);
        }
    }
    
    promptSaveRanking() {
        const name = prompt('🎉 축하합니다! 랭킹에 등록하시겠습니까?\n이름을 입력해주세요:');
        
        if (name && name.trim()) {
            this.saveToRanking(name.trim());
        }
    }
    
    saveToRanking(playerName) {
        const rankings = JSON.parse(localStorage.getItem('numberGameRankings') || '[]');
        
        rankings.push({
            name: playerName,
            score: this.attempts,
            date: new Date().toISOString()
        });
        
        // 점수 낮은 순으로 정렬 (시도 횟수가 적을수록 좋음)
        rankings.sort((a, b) => a.score - b.score);
        
        // 상위 5개만 유지
        const top5 = rankings.slice(0, 5);
        
        localStorage.setItem('numberGameRankings', JSON.stringify(top5));
        
        // 랭킹 등록 확인
        const rank = top5.findIndex(r => r.name === playerName && r.score === this.attempts) + 1;
        if (rank <= 5) {
            alert(`🏆 ${rank}위로 랭킹에 등록되었습니다!`);
        }
    }
    
    updateBestScore() {
        if (this.bestScore) {
            this.bestScoreSpan.textContent = `${this.bestScore}번`;
        }
        
        if (this.guessInput.disabled && (!this.bestScore || this.attempts < parseInt(this.bestScore))) {
            this.bestScore = this.attempts;
            localStorage.setItem('numberGameBest', this.bestScore);
            this.bestScoreSpan.textContent = `${this.bestScore}번`;
            
            if (this.attempts === parseInt(this.bestScore)) {
                setTimeout(() => {
                    this.showMessage(`🏆 새로운 최고 기록! ${this.bestScore}번`, 'success');
                }, 1000);
            }
        }
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new NumberGame();
});