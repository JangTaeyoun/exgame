class MoleGame {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.highScore = localStorage.getItem('moleGameHighScore') || 0;
        this.isPlaying = false;
        this.moleInterval = null;
        this.timerInterval = null;
        this.currentMole = null;
        
        this.scoreSpan = document.getElementById('score');
        this.timeLeftSpan = document.getElementById('timeLeft');
        this.highScoreSpan = document.getElementById('highScore');
        this.messageDiv = document.getElementById('message');
        this.startBtn = document.getElementById('startBtn');
        this.holes = document.querySelectorAll('.mole-hole');
        
        this.init();
    }
    
    init() {
        this.highScoreSpan.textContent = this.highScore;
        
        this.startBtn.addEventListener('click', () => this.startGame());
        
        this.holes.forEach(hole => {
            hole.addEventListener('click', () => this.whackMole(hole));
        });
    }
    
    startGame() {
        console.log('게임 시작!'); // 디버깅용
        
        if (this.isPlaying) {
            console.log('이미 게임 진행 중');
            return;
        }
        
        this.isPlaying = true;
        this.score = 0;
        this.timeLeft = 30;
        this.scoreSpan.textContent = '0';
        this.timeLeftSpan.textContent = '30';
        this.messageDiv.innerHTML = '';
        this.startBtn.disabled = true;
        this.startBtn.textContent = '게임 진행 중...';
        
        // 이전 타이머들 정리
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        if (this.moleInterval) {
            clearTimeout(this.moleInterval);
        }
        
        // 모든 구멍 초기화
        this.holes.forEach(hole => hole.classList.remove('active'));
        this.currentMole = null;
        
        // 타이머 시작
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.timeLeftSpan.textContent = this.timeLeft;
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
        
        // 두더지 나타내기 시작
        this.showMole();
    }
    
    showMole() {
        if (!this.isPlaying) {
            console.log('게임이 진행 중이 아님');
            return;
        }
        
        // 이전 두더지 숨기기
        if (this.currentMole) {
            this.currentMole.classList.remove('active');
        }
        
        // 랜덤 구멍 선택
        const randomIndex = Math.floor(Math.random() * this.holes.length);
        this.currentMole = this.holes[randomIndex];
        this.currentMole.classList.add('active');
        
        console.log('두더지 등장:', randomIndex); // 디버깅용
        
        // 난이도 조정: 시간이 지날수록 빠르게
        const difficulty = Math.max(500, 1200 - (30 - this.timeLeft) * 20);
        
        this.moleInterval = setTimeout(() => {
            if (!this.isPlaying) return;
            
            if (this.currentMole) {
                this.currentMole.classList.remove('active');
            }
            this.showMole();
        }, difficulty);
    }
    
    whackMole(hole) {
        if (!this.isPlaying) return;
        if (!hole.classList.contains('active')) return;
        
        // 두더지 맞춤!
        this.score++;
        this.scoreSpan.textContent = this.score;
        hole.classList.remove('active');
        
        // 시각적 피드백
        hole.style.transform = 'scale(0.9)';
        setTimeout(() => {
            hole.style.transform = 'scale(1)';
        }, 100);
        
        // 즉시 다음 두더지 표시
        clearTimeout(this.moleInterval);
        this.showMole();
    }
    
    endGame() {
        this.isPlaying = false;
        clearInterval(this.timerInterval);
        clearTimeout(this.moleInterval);
        
        if (this.currentMole) {
            this.currentMole.classList.remove('active');
        }
        
        this.startBtn.disabled = false;
        this.startBtn.textContent = '게임 시작';
        
        // 최고 점수 업데이트
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('moleGameHighScore', this.highScore);
            this.highScoreSpan.textContent = this.highScore;
            this.messageDiv.className = 'message success';
            this.messageDiv.textContent = `🎉 새로운 최고 점수! ${this.score}점을 획득하셨습니다!`;
        } else {
            this.messageDiv.className = 'message info';
            this.messageDiv.textContent = `게임 종료! 총 ${this.score}점을 획득하셨습니다.`;
        }
        
        // 랭킹 저장 제안
        if (this.score > 0) {
            setTimeout(() => {
                this.promptSaveRanking();
            }, 1500);
        }
    }
    
    promptSaveRanking() {
        const name = prompt('랭킹에 등록하시겠습니까?\n이름을 입력해주세요:');
        
        if (name && name.trim()) {
            this.saveToRanking(name.trim());
        }
    }
    
    saveToRanking(playerName) {
        const rankings = JSON.parse(localStorage.getItem('moleGameRankings') || '[]');
        
        rankings.push({
            name: playerName,
            score: this.score,
            date: new Date().toISOString()
        });
        
        // 점수 높은 순으로 정렬
        rankings.sort((a, b) => b.score - a.score);
        
        // 상위 5개만 유지
        const top5 = rankings.slice(0, 5);
        
        localStorage.setItem('moleGameRankings', JSON.stringify(top5));
        
        // 랭킹 등록 확인
        const rank = top5.findIndex(r => r.name === playerName && r.score === this.score) + 1;
        if (rank <= 5) {
            alert(`🏆 ${rank}위로 랭킹에 등록되었습니다!`);
        }
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new MoleGame();
});