class MemoryGame {
    constructor() {
        this.cards = ['🍕', '🍔', '🍟', '🌭', '🍿', '🥓', '🥚', '🍗'];
        this.gameCards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.isProcessing = false;
        
        this.memoryGrid = document.getElementById('memoryGrid');
        this.movesSpan = document.getElementById('moves');
        this.matchedSpan = document.getElementById('matched');
        this.timeSpan = document.getElementById('time');
        this.messageDiv = document.getElementById('message');
        this.resetBtn = document.getElementById('resetBtn');
        
        this.init();
    }
    
    init() {
        this.resetBtn.addEventListener('click', () => this.startNewGame());
        this.startNewGame();
    }
    
    startNewGame() {
        this.matchedPairs = 0;
        this.moves = 0;
        this.timer = 0;
        this.flippedCards = [];
        this.isProcessing = false;
        
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        
        this.movesSpan.textContent = '0';
        this.matchedSpan.textContent = '0 / 8';
        this.timeSpan.textContent = '0:00';
        this.messageDiv.innerHTML = '';
        
        this.createGameBoard();
    }
    
    createGameBoard() {
        this.gameCards = [...this.cards, ...this.cards]
            .sort(() => Math.random() - 0.5)
            .map((emoji, index) => ({
                id: index,
                emoji: emoji,
                flipped: false,
                matched: false
            }));
        
        this.memoryGrid.innerHTML = '';
        
        this.gameCards.forEach((card) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'memory-card';
            cardElement.dataset.id = card.id;
            
            const content = document.createElement('div');
            content.className = 'card-content';
            content.textContent = card.emoji;
            
            cardElement.appendChild(content);
            cardElement.addEventListener('click', () => this.flipCard(card.id));
            
            this.memoryGrid.appendChild(cardElement);
        });
    }
    
    flipCard(cardId) {
        if (this.isProcessing) return;
        
        const card = this.gameCards.find(c => c.id === cardId);
        if (card.flipped || card.matched) return;
        
        if (this.flippedCards.length >= 2) return;
        
        // 타이머 시작
        if (!this.timerInterval) {
            this.startTimer();
        }
        
        card.flipped = true;
        this.flippedCards.push(card);
        this.updateCardDisplay(cardId);
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.movesSpan.textContent = this.moves;
            this.checkMatch();
        }
    }
    
    checkMatch() {
        this.isProcessing = true;
        const [card1, card2] = this.flippedCards;
        
        if (card1.emoji === card2.emoji) {
            setTimeout(() => {
                card1.matched = true;
                card2.matched = true;
                this.updateCardDisplay(card1.id);
                this.updateCardDisplay(card2.id);
                this.matchedPairs++;
                this.matchedSpan.textContent = `${this.matchedPairs} / 8`;
                this.flippedCards = [];
                this.isProcessing = false;
                
                if (this.matchedPairs === 8) {
                    this.gameWon();
                }
            }, 500);
        } else {
            setTimeout(() => {
                card1.flipped = false;
                card2.flipped = false;
                this.updateCardDisplay(card1.id);
                this.updateCardDisplay(card2.id);
                this.flippedCards = [];
                this.isProcessing = false;
            }, 1000);
        }
    }
    
    updateCardDisplay(cardId) {
        const cardElement = this.memoryGrid.querySelector(`[data-id="${cardId}"]`);
        const card = this.gameCards.find(c => c.id === cardId);
        
        cardElement.className = 'memory-card';
        if (card.flipped) {
            cardElement.classList.add('flipped');
        }
        if (card.matched) {
            cardElement.classList.add('matched');
        }
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            const minutes = Math.floor(this.timer / 60);
            const seconds = this.timer % 60;
            this.timeSpan.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    gameWon() {
        clearInterval(this.timerInterval);
        this.messageDiv.className = 'message success';
        this.messageDiv.textContent = `🎉 축하합니다! ${this.moves}번 만에 ${this.timer}초에 완료하셨습니다!`;
        
        setTimeout(() => {
            this.promptSaveRanking();
        }, 1500);
    }
    
    promptSaveRanking() {
        const name = prompt('🎉 축하합니다! 랭킹에 등록하시겠습니까?\n이름을 입력해주세요:');
        
        if (name && name.trim()) {
            this.saveToRanking(name.trim());
        }
    }
    
    saveToRanking(playerName) {
        const rankings = JSON.parse(localStorage.getItem('memoryGameRankings') || '[]');
        
        rankings.push({
            name: playerName,
            time: this.timer,
            moves: this.moves,
            date: new Date().toISOString()
        });
        
        // 시간 순으로 정렬 (시간이 적을수록 좋음)
        rankings.sort((a, b) => {
            if (a.time === b.time) {
                return a.moves - b.moves; // 시간이 같으면 이동 횟수로 비교
            }
            return a.time - b.time;
        });
        
        // 상위 5개만 유지
        const top5 = rankings.slice(0, 5);
        
        localStorage.setItem('memoryGameRankings', JSON.stringify(top5));
        
        // 랭킹 등록 확인
        const rank = top5.findIndex(r => r.name === playerName && r.time === this.timer && r.moves === this.moves) + 1;
        if (rank <= 5) {
            alert(`🏆 ${rank}위로 랭킹에 등록되었습니다!`);
        }
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});