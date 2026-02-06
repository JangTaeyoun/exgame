class RankingSystem {
    constructor() {
        this.numberRankingDiv = document.getElementById('numberRanking');
        this.memoryRankingDiv = document.getElementById('memoryRanking');
        this.moleRankingDiv = document.getElementById('moleRanking');
        this.clearBtn = document.getElementById('clearRankings');
        
        this.init();
    }
    
    init() {
        this.loadAllRankings();
        
        this.clearBtn.addEventListener('click', () => {
            if (confirm('정말로 모든 랭킹을 초기화하시겠습니까?')) {
                this.clearAllRankings();
            }
        });
    }
    
    loadAllRankings() {
        this.loadNumberRanking();
        this.loadMemoryRanking();
        this.loadMoleRanking();
    }
    
    loadNumberRanking() {
        const rankings = JSON.parse(localStorage.getItem('numberGameRankings') || '[]');
        
        if (rankings.length === 0) {
            this.numberRankingDiv.innerHTML = '<div class="no-data">아직 기록이 없습니다</div>';
            return;
        }
        
        this.numberRankingDiv.innerHTML = rankings.map((record, index) => `
            <div class="ranking-item ${index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : ''}">
                <div class="rank-badge">${this.getRankBadge(index + 1)}</div>
                <div class="rank-info">
                    <div class="player-name">${record.name}</div>
                    <div class="rank-score">${record.score}번 시도</div>
                </div>
                <div class="rank-date">${this.formatDate(record.date)}</div>
            </div>
        `).join('');
    }
    
    loadMemoryRanking() {
        const rankings = JSON.parse(localStorage.getItem('memoryGameRankings') || '[]');
        
        if (rankings.length === 0) {
            this.memoryRankingDiv.innerHTML = '<div class="no-data">아직 기록이 없습니다</div>';
            return;
        }
        
        this.memoryRankingDiv.innerHTML = rankings.map((record, index) => `
            <div class="ranking-item ${index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : ''}">
                <div class="rank-badge">${this.getRankBadge(index + 1)}</div>
                <div class="rank-info">
                    <div class="player-name">${record.name}</div>
                    <div class="rank-score">${this.formatTime(record.time)} / ${record.moves}회</div>
                </div>
                <div class="rank-date">${this.formatDate(record.date)}</div>
            </div>
        `).join('');
    }
    
    loadMoleRanking() {
        const rankings = JSON.parse(localStorage.getItem('moleGameRankings') || '[]');
        
        if (rankings.length === 0) {
            this.moleRankingDiv.innerHTML = '<div class="no-data">아직 기록이 없습니다</div>';
            return;
        }
        
        this.moleRankingDiv.innerHTML = rankings.map((record, index) => `
            <div class="ranking-item ${index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : ''}">
                <div class="rank-badge">${this.getRankBadge(index + 1)}</div>
                <div class="rank-info">
                    <div class="player-name">${record.name}</div>
                    <div class="rank-score">${record.score}점</div>
                </div>
                <div class="rank-date">${this.formatDate(record.date)}</div>
            </div>
        `).join('');
    }
    
    getRankBadge(rank) {
        const badges = {
            1: '🥇',
            2: '🥈',
            3: '🥉',
            4: '4위',
            5: '5위'
        };
        return badges[rank] || rank + '위';
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days === 0) return '오늘';
        if (days === 1) return '어제';
        if (days < 7) return `${days}일 전`;
        
        return `${date.getMonth() + 1}/${date.getDate()}`;
    }
    
    clearAllRankings() {
        localStorage.removeItem('numberGameRankings');
        localStorage.removeItem('memoryGameRankings');
        localStorage.removeItem('moleGameRankings');
        this.loadAllRankings();
        alert('모든 랭킹이 초기화되었습니다.');
    }
}

// 랭킹 시스템 초기화
document.addEventListener('DOMContentLoaded', () => {
    new RankingSystem();
});