class LottoApp {
    constructor() {
        this.selectedNumbers = [];
        this.currentMode = 'random';
        this.currentAnalysisMode = 'results';
        this.history = this.loadHistory();
        
        this.initializeElements();
        this.bindEvents();
        this.renderNumberGrid();
        this.renderHistory();
        this.loadSavedNumbers();
        this.loadResultsStats();
    }

    initializeElements() {
        this.modeBtns = document.querySelectorAll('.mode-btn');
        this.randomMode = document.querySelector('.random-mode');
        this.customMode = document.querySelector('.custom-mode');
        this.numberGrid = document.querySelector('.number-grid');
        this.selectedList = document.querySelector('.selected-list');
        this.generateBtn = document.querySelector('.generate-btn');
        this.saveBtn = document.querySelector('.save-btn');
        this.saveDbBtn = document.querySelector('.save-db-btn');
        this.clearHistoryBtn = document.querySelector('.clear-history-btn');
        this.refreshSavedBtn = document.querySelector('.refresh-saved-btn');
        this.numberSets = document.querySelector('.number-sets');
        this.historyList = document.querySelector('.history-list');
        this.savedList = document.querySelector('.saved-list');
        this.setCount = document.getElementById('setCount');
        
        // 로또 결과 관련 요소들
        this.viewResultsBtn = document.querySelector('.view-results-btn');
        this.resultsStats = document.querySelector('.results-stats');
        this.resultsList = document.querySelector('.results-list');
        
        // API 가져오기 관련 요소들
        this.fetchSingleBtn = document.querySelector('.fetch-single-btn');
        this.fetchRangeBtn = document.querySelector('.fetch-range-btn');
        this.drawNoInput = document.getElementById('drawNoInput');
        this.startDrawNoInput = document.getElementById('startDrawNo');
        this.endDrawNoInput = document.getElementById('endDrawNo');
        
        // 당첨 확인 관련 요소들
        this.checkAllBtn = document.querySelector('.check-all-btn');
        this.checkRangeBtn = document.querySelector('.check-range-btn');
        this.winningDrawNoInput = document.getElementById('winningDrawNo');
        this.winningStartDrawNoInput = document.getElementById('winningStartDrawNo');
        this.winningEndDrawNoInput = document.getElementById('winningEndDrawNo');
        this.winningSummary = document.querySelector('.winning-summary');
        this.winningResults = document.querySelector('.winning-results');
        
        // 분석 모드 관련 요소들
        this.analysisModeBtns = document.querySelectorAll('.analysis-mode-btn');
        this.resultsMode = document.querySelector('.results-mode');
        this.checkMode = document.querySelector('.check-mode');
    }

    bindEvents() {
        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode));
        });

        this.analysisModeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchAnalysisMode(e.target.dataset.analysisMode));
        });

        this.generateBtn.addEventListener('click', () => this.generateNumbers());
        this.saveBtn.addEventListener('click', () => this.saveToHistory());
        this.saveDbBtn.addEventListener('click', () => this.saveToDatabase());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        this.refreshSavedBtn.addEventListener('click', () => this.loadSavedNumbers());
        
        // 로또 결과 이벤트 바인딩
        this.viewResultsBtn.addEventListener('click', () => this.viewLottoResults());
        
        // API 가져오기 이벤트 바인딩
        this.fetchSingleBtn.addEventListener('click', () => this.fetchSingleResult());
        this.fetchRangeBtn.addEventListener('click', () => this.fetchRangeResults());
        
        // 당첨 확인 이벤트 바인딩
        this.checkAllBtn.addEventListener('click', () => this.checkWinningForDraw());
        this.checkRangeBtn.addEventListener('click', () => this.checkWinningForRange());
    }

    renderNumberGrid() {
        this.numberGrid.innerHTML = '';
        for (let i = 1; i <= 45; i++) {
            const button = document.createElement('button');
            button.className = 'number-btn';
            button.textContent = i;
            button.addEventListener('click', () => this.toggleNumber(i));
            this.numberGrid.appendChild(button);
        }
    }

    switchMode(mode) {
        this.currentMode = mode;
        
        this.modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        this.randomMode.classList.toggle('active', mode === 'random');
        this.customMode.classList.toggle('active', mode === 'custom');

        this.selectedNumbers = [];
        this.updateSelectedDisplay();
        this.updateNumberGrid();
    }

    switchAnalysisMode(mode) {
        this.currentAnalysisMode = mode;
        
        this.analysisModeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.analysisMode === mode);
        });

        this.resultsMode.classList.toggle('active', mode === 'results');
        this.checkMode.classList.toggle('active', mode === 'check');
    }

    toggleNumber(number) {
        if (this.currentMode !== 'custom') return;

        const index = this.selectedNumbers.indexOf(number);
        
        if (index > -1) {
            this.selectedNumbers.splice(index, 1);
        } else {
            if (this.selectedNumbers.length >= 6) {
                alert('최대 6개까지만 선택할 수 있습니다.');
                return;
            }
            this.selectedNumbers.push(number);
        }

        this.selectedNumbers.sort((a, b) => a - b);
        this.updateSelectedDisplay();
        this.updateNumberGrid();
    }

    updateSelectedDisplay() {
        this.selectedList.innerHTML = '';
        this.selectedNumbers.forEach(num => {
            const span = document.createElement('span');
            span.className = `selected-number ${this.getNumberColorClass(num)}`;
            span.textContent = num;
            this.selectedList.appendChild(span);
        });
    }

    updateNumberGrid() {
        const buttons = this.numberGrid.querySelectorAll('.number-btn');
        buttons.forEach(btn => {
            const number = parseInt(btn.textContent);
            btn.classList.toggle('selected', this.selectedNumbers.includes(number));
        });
    }

    getNumberColorClass(number) {
        if (number >= 1 && number <= 10) return 'yellow';
        if (number >= 11 && number <= 20) return 'skyblue';
        if (number >= 21 && number <= 30) return 'red';
        if (number >= 31 && number <= 40) return 'gray';
        if (number >= 41 && number <= 45) return 'lightgreen';
        return '';
    }

    generateRandomNumbers(count = 6, exclude = []) {
        const available = [];
        for (let i = 1; i <= 45; i++) {
            if (!exclude.includes(i)) {
                available.push(i);
            }
        }

        const result = [];
        for (let i = 0; i < count; i++) {
            if (available.length === 0) break;
            const randomIndex = Math.floor(Math.random() * available.length);
            result.push(available.splice(randomIndex, 1)[0]);
        }

        return result.sort((a, b) => a - b);
    }

    generateNumbers() {
        const sets = [];
        const setCountValue = parseInt(this.setCount.value);

        for (let i = 0; i < setCountValue; i++) {
            let numbers;
            
            if (this.currentMode === 'random') {
                numbers = this.generateRandomNumbers(6);
            } else {
                const remaining = 6 - this.selectedNumbers.length;
                const randomNumbers = this.generateRandomNumbers(remaining, this.selectedNumbers);
                numbers = [...this.selectedNumbers, ...randomNumbers].sort((a, b) => a - b);
            }

            sets.push(numbers);
        }

        this.renderResults(sets);
        this.currentResults = sets;
        this.saveBtn.style.display = 'inline-block';
        this.saveDbBtn.style.display = 'inline-block';
    }

    renderResults(sets) {
        this.numberSets.innerHTML = '';
        
        sets.forEach((numbers, index) => {
            const setDiv = document.createElement('div');
            setDiv.className = 'number-set';
            
            const label = document.createElement('div');
            label.className = 'set-label';
            label.textContent = `${index + 1}세트`;
            
            const numbersDiv = document.createElement('div');
            numbersDiv.className = 'lotto-numbers';
            
            numbers.forEach(number => {
                const numberSpan = document.createElement('span');
                numberSpan.className = `lotto-number ${this.getNumberColorClass(number)}`;
                numberSpan.textContent = number;
                numbersDiv.appendChild(numberSpan);
            });
            
            setDiv.appendChild(label);
            setDiv.appendChild(numbersDiv);
            this.numberSets.appendChild(setDiv);
        });
    }

    saveToHistory() {
        if (!this.currentResults) return;

        const timestamp = new Date();
        const historyItem = {
            id: Date.now(),
            sets: this.currentResults,
            date: timestamp.toLocaleString('ko-KR', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
            mode: this.currentMode
        };

        this.history.unshift(historyItem);
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }

        this.saveHistory();
        this.renderHistory();
        this.saveBtn.style.display = 'none';
        
        alert('히스토리에 저장되었습니다!');
    }

    renderHistory() {
        this.historyList.innerHTML = '';
        
        if (this.history.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-message';
            emptyMsg.textContent = '저장된 번호가 없습니다.';
            this.historyList.appendChild(emptyMsg);
            return;
        }

        this.history.forEach(item => {
            item.sets.forEach((numbers, setIndex) => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                
                const numbersDiv = document.createElement('div');
                numbersDiv.className = 'history-numbers';
                
                numbers.forEach(number => {
                    const numberSpan = document.createElement('span');
                    numberSpan.className = `history-number ${this.getNumberColorClass(number)}`;
                    numberSpan.textContent = number;
                    numbersDiv.appendChild(numberSpan);
                });
                
                const infoDiv = document.createElement('div');
                const dateSpan = document.createElement('div');
                dateSpan.className = 'history-date';
                dateSpan.textContent = `${item.date} (${item.sets.length > 1 ? `${setIndex + 1}/${item.sets.length}세트` : '1세트'})`;
                
                infoDiv.appendChild(dateSpan);
                
                historyItem.appendChild(numbersDiv);
                historyItem.appendChild(infoDiv);
                this.historyList.appendChild(historyItem);
            });
        });
    }

    clearHistory() {
        if (this.history.length === 0) return;
        
        if (confirm('모든 히스토리를 삭제하시겠습니까?')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('lottoHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('히스토리 로드 중 오류:', e);
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('lottoHistory', JSON.stringify(this.history));
        } catch (e) {
            console.error('히스토리 저장 중 오류:', e);
        }
    }

    async saveToDatabase() {
        if (!this.currentResults) return;

        try {
            const response = await fetch('/api/lotto/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    sets: this.currentResults,
                    mode: this.currentMode
                })
            });

            if (response.ok) {
                const message = await response.text();
                alert(message);
                this.saveDbBtn.style.display = 'none';
                this.loadSavedNumbers();
            } else {
                const error = await response.text();
                alert('저장 실패: ' + error);
            }
        } catch (error) {
            console.error('DB 저장 중 오류:', error);
            alert('저장 중 오류가 발생했습니다.');
        }
    }

    async loadSavedNumbers() {
        try {
            const response = await fetch('/api/lotto/saved');
            if (response.ok) {
                const savedNumbers = await response.json();
                this.renderSavedNumbers(savedNumbers);
            } else {
                console.error('저장된 번호 로드 실패');
            }
        } catch (error) {
            console.error('저장된 번호 로드 중 오류:', error);
        }
    }

    renderSavedNumbers(savedNumbers) {
        this.savedList.innerHTML = '';
        
        if (savedNumbers.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-message';
            emptyMsg.textContent = 'DB에 저장된 번호가 없습니다.';
            this.savedList.appendChild(emptyMsg);
            return;
        }

        savedNumbers.forEach(item => {
            const savedItem = document.createElement('div');
            savedItem.className = 'saved-item';
            
            const numbersDiv = document.createElement('div');
            numbersDiv.className = 'saved-numbers';
            
            const numbers = item.numbers.split(',').map(n => parseInt(n.trim()));
            numbers.forEach(number => {
                const numberSpan = document.createElement('span');
                numberSpan.className = `saved-number ${this.getNumberColorClass(number)}`;
                numberSpan.textContent = number;
                numbersDiv.appendChild(numberSpan);
            });
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'saved-info';
            
            const dateSpan = document.createElement('div');
            dateSpan.className = 'saved-date';
            const date = new Date(item.createdAt);
            dateSpan.textContent = date.toLocaleString('ko-KR');
            
            const modeSpan = document.createElement('div');
            modeSpan.className = 'saved-mode';
            modeSpan.textContent = `모드: ${item.generationMode === 'random' ? '완전 랜덤' : '일부 선택'}`;
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-saved-btn';
            deleteBtn.textContent = '삭제';
            deleteBtn.onclick = () => this.deleteSavedNumber(item.id);
            
            infoDiv.appendChild(dateSpan);
            infoDiv.appendChild(modeSpan);
            infoDiv.appendChild(deleteBtn);
            
            savedItem.appendChild(numbersDiv);
            savedItem.appendChild(infoDiv);
            this.savedList.appendChild(savedItem);
        });
    }

    async deleteSavedNumber(id) {
        if (!confirm('이 번호를 삭제하시겠습니까?')) return;

        try {
            const response = await fetch(`/api/lotto/saved/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert('삭제되었습니다.');
                this.loadSavedNumbers();
            } else {
                const error = await response.text();
                alert('삭제 실패: ' + error);
            }
        } catch (error) {
            console.error('삭제 중 오류:', error);
            alert('삭제 중 오류가 발생했습니다.');
        }
    }

    async importLottoResults() {
        if (!confirm('로또 결과 데이터를 가져오시겠습니까? (약 1,184건)')) return;

        try {
            this.importResultsBtn.disabled = true;
            this.importResultsBtn.textContent = '가져오는 중...';

            const response = await fetch('/api/lotto-results/import', {
                method: 'POST'
            });

            if (response.ok) {
                const message = await response.text();
                alert('데이터 가져오기 완료: ' + message);
                this.loadResultsStats();
            } else {
                const error = await response.text();
                alert('가져오기 실패: ' + error);
            }
        } catch (error) {
            console.error('데이터 가져오기 중 오류:', error);
            alert('데이터 가져오기 중 오류가 발생했습니다.');
        } finally {
            this.importResultsBtn.disabled = false;
            this.importResultsBtn.textContent = '결과 데이터 가져오기';
        }
    }

    async loadResultsStats() {
        try {
            const response = await fetch('/api/lotto-results/stats');
            if (response.ok) {
                const stats = await response.json();
                this.renderResultsStats(stats);
            }
        } catch (error) {
            console.error('통계 로드 중 오류:', error);
        }
    }

    renderResultsStats(stats) {
        this.resultsStats.innerHTML = '';
        
        if (stats.totalCount > 0) {
            const statsDiv = document.createElement('div');
            statsDiv.className = 'stats-info';
            statsDiv.innerHTML = `
                <span class="stats-item">총 ${stats.totalCount}회차</span>
                <span class="stats-item">최근 회차: ${stats.maxDrawNo}회</span>
            `;
            this.resultsStats.appendChild(statsDiv);
        } else {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-message';
            emptyMsg.textContent = '로또 결과 데이터가 없습니다. 데이터를 가져와주세요.';
            this.resultsStats.appendChild(emptyMsg);
        }
    }

    async viewLottoResults() {
        try {
            this.viewResultsBtn.disabled = true;
            this.viewResultsBtn.textContent = '로딩 중...';

            const response = await fetch('/api/lotto-results/all');
            if (response.ok) {
                const results = await response.json();
                this.renderLottoResults(results.slice(0, 5)); // 최신 5회차만 표시
            } else {
                alert('결과 조회 실패');
            }
        } catch (error) {
            console.error('결과 조회 중 오류:', error);
            alert('결과 조회 중 오류가 발생했습니다.');
        } finally {
            this.viewResultsBtn.disabled = false;
            this.viewResultsBtn.textContent = '결과 보기';
        }
    }

    renderLottoResults(results) {
        this.resultsList.innerHTML = '';
        
        if (results.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-message';
            emptyMsg.textContent = '표시할 로또 결과가 없습니다.';
            this.resultsList.appendChild(emptyMsg);
            return;
        }

        results.forEach(result => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            
            const numbersDiv = document.createElement('div');
            numbersDiv.className = 'result-numbers';
            
            // 메인 번호들
            const mainNumbers = [result.number1, result.number2, result.number3, 
                               result.number4, result.number5, result.number6];
            mainNumbers.forEach(number => {
                const numberSpan = document.createElement('span');
                numberSpan.className = `result-number ${this.getNumberColorClass(number)}`;
                numberSpan.textContent = number;
                numbersDiv.appendChild(numberSpan);
            });
            
            // '+' 기호 추가
            const plusSpan = document.createElement('span');
            plusSpan.className = 'plus-symbol';
            plusSpan.textContent = '+';
            numbersDiv.appendChild(plusSpan);
            
            // 보너스 번호
            const bonusSpan = document.createElement('span');
            bonusSpan.className = `result-number bonus ${this.getNumberColorClass(result.bonusNumber)}`;
            bonusSpan.textContent = result.bonusNumber;
            numbersDiv.appendChild(bonusSpan);
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'result-info';
            
            const drawInfo = document.createElement('div');
            drawInfo.className = 'draw-info';
            drawInfo.textContent = `${result.drawNo}회차`;
            
            const dateInfo = document.createElement('div');
            dateInfo.className = 'date-info';
            const date = new Date(result.drawDate);
            dateInfo.textContent = date.toLocaleDateString('ko-KR');
            
            infoDiv.appendChild(drawInfo);
            infoDiv.appendChild(dateInfo);
            
            resultItem.appendChild(numbersDiv);
            resultItem.appendChild(infoDiv);
            this.resultsList.appendChild(resultItem);
        });
    }

    async clearLottoResults() {
        if (!confirm('모든 로또 결과 데이터를 삭제하시겠습니까?')) return;

        try {
            const response = await fetch('/api/lotto-results/clear', {
                method: 'DELETE'
            });

            if (response.ok) {
                const message = await response.text();
                alert(message);
                this.loadResultsStats();
                this.resultsList.innerHTML = '';
            } else {
                const error = await response.text();
                alert('삭제 실패: ' + error);
            }
        } catch (error) {
            console.error('삭제 중 오류:', error);
            alert('삭제 중 오류가 발생했습니다.');
        }
    }

    async fetchSingleResult() {
        const drawNo = parseInt(this.drawNoInput.value);
        
        if (!drawNo || drawNo < 1) {
            alert('유효한 회차 번호를 입력해주세요.');
            return;
        }

        try {
            this.fetchSingleBtn.disabled = true;
            this.fetchSingleBtn.textContent = '가져오는 중...';

            const response = await fetch(`/api/lotto-results/fetch/${drawNo}`, {
                method: 'POST'
            });

            if (response.ok) {
                const message = await response.text();
                alert(message);
                this.drawNoInput.value = '';
                this.loadResultsStats();
            } else {
                const error = await response.text();
                alert('가져오기 실패: ' + error);
            }
        } catch (error) {
            console.error('API 가져오기 중 오류:', error);
            alert('가져오기 중 오류가 발생했습니다.');
        } finally {
            this.fetchSingleBtn.disabled = false;
            this.fetchSingleBtn.textContent = 'API에서 가져오기';
        }
    }

    async fetchRangeResults() {
        const startDrawNo = parseInt(this.startDrawNoInput.value);
        const endDrawNo = parseInt(this.endDrawNoInput.value);
        
        if (!startDrawNo || !endDrawNo || startDrawNo < 1 || endDrawNo < 1) {
            alert('유효한 시작 회차와 끝 회차를 입력해주세요.');
            return;
        }
        
        if (startDrawNo > endDrawNo) {
            alert('시작 회차가 끝 회차보다 클 수 없습니다.');
            return;
        }
        
        if (endDrawNo - startDrawNo > 50) {
            alert('한 번에 최대 50회차까지만 가져올 수 있습니다.');
            return;
        }

        if (!confirm(`${startDrawNo}회차부터 ${endDrawNo}회차까지 가져오시겠습니까? (총 ${endDrawNo - startDrawNo + 1}회차)`)) {
            return;
        }

        try {
            this.fetchRangeBtn.disabled = true;
            this.fetchRangeBtn.textContent = '가져오는 중...';

            const response = await fetch('/api/lotto-results/fetch-range', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    startDrawNo: startDrawNo,
                    endDrawNo: endDrawNo
                })
            });

            if (response.ok) {
                const message = await response.text();
                alert('범위 가져오기 완료:\n' + message);
                this.startDrawNoInput.value = '';
                this.endDrawNoInput.value = '';
                this.loadResultsStats();
            } else {
                const error = await response.text();
                alert('범위 가져오기 실패: ' + error);
            }
        } catch (error) {
            console.error('범위 가져오기 중 오류:', error);
            alert('범위 가져오기 중 오류가 발생했습니다.');
        } finally {
            this.fetchRangeBtn.disabled = false;
            this.fetchRangeBtn.textContent = '범위 가져오기';
        }
    }

    async checkWinningForDraw() {
        const drawNo = parseInt(this.winningDrawNoInput.value);
        
        if (!drawNo || drawNo < 1) {
            alert('유효한 회차 번호를 입력해주세요.');
            return;
        }

        try {
            this.checkAllBtn.disabled = true;
            this.checkAllBtn.textContent = '확인 중...';

            // 당첨 확인 API 호출
            const response = await fetch(`/api/lotto-winning/check-draw/${drawNo}`, {
                method: 'POST'
            });

            if (response.ok) {
                const results = await response.json();
                
                // 요약 정보 조회
                const summaryResponse = await fetch(`/api/lotto-winning/summary/${drawNo}`);
                if (summaryResponse.ok) {
                    const summary = await summaryResponse.json();
                    this.renderWinningSummary(summary);
                }
                
                this.renderWinningResults(results, drawNo);
            } else {
                const error = await response.text();
                alert('당첨 확인 실패: ' + error);
            }
        } catch (error) {
            console.error('당첨 확인 중 오류:', error);
            alert('당첨 확인 중 오류가 발생했습니다.');
        } finally {
            this.checkAllBtn.disabled = false;
            this.checkAllBtn.textContent = '확인';
        }
    }

    async checkWinningForRange() {
        const startDrawNo = parseInt(this.winningStartDrawNoInput.value);
        const endDrawNo = parseInt(this.winningEndDrawNoInput.value);
        
        if (!startDrawNo || !endDrawNo || startDrawNo < 1 || endDrawNo < 1) {
            alert('유효한 시작 회차와 끝 회차를 입력해주세요.');
            return;
        }
        
        if (startDrawNo > endDrawNo) {
            alert('시작 회차가 끝 회차보다 클 수 없습니다.');
            return;
        }
        
        if (endDrawNo - startDrawNo > 50) {
            alert('한 번에 최대 50회차까지만 확인할 수 있습니다.');
            return;
        }

        try {
            this.checkRangeBtn.disabled = true;
            this.checkRangeBtn.textContent = '확인 중...';
            
            let allResults = [];
            let summaryData = {
                startDrawNo: startDrawNo,
                endDrawNo: endDrawNo,
                totalNumbers: 0,
                firstPrize: 0,
                secondPrize: 0,
                thirdPrize: 0,
                fourthPrize: 0,
                fifthPrize: 0,
                noWin: 0
            };

            // 각 회차별로 당첨 확인
            for (let drawNo = startDrawNo; drawNo <= endDrawNo; drawNo++) {
                try {
                    const response = await fetch(`/api/lotto-winning/check-draw/${drawNo}`, {
                        method: 'POST'
                    });
                    
                    if (response.ok) {
                        const results = await response.json();
                        results.forEach(result => {
                            result.drawNo = drawNo; // 회차 정보 추가
                            allResults.push(result);
                            
                            // 통계 집계
                            summaryData.totalNumbers++;
                            switch(result.prize) {
                                case '1등': summaryData.firstPrize++; break;
                                case '2등': summaryData.secondPrize++; break;
                                case '3등': summaryData.thirdPrize++; break;
                                case '4등': summaryData.fourthPrize++; break;
                                case '5등': summaryData.fifthPrize++; break;
                                default: summaryData.noWin++; break;
                            }
                        });
                    }
                } catch (error) {
                    console.error(`${drawNo}회차 확인 중 오류:`, error);
                }
            }
            
            this.renderWinningSummaryRange(summaryData);
            this.renderWinningResults(allResults);
            
        } catch (error) {
            console.error('범위 당첨 확인 중 오류:', error);
            alert('범위 당첨 확인 중 오류가 발생했습니다.');
        } finally {
            this.checkRangeBtn.disabled = false;
            this.checkRangeBtn.textContent = '범위 확인';
        }
    }

    renderWinningSummaryRange(summary) {
        this.winningSummary.innerHTML = '';
        
        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'summary-info';
        
        summaryDiv.innerHTML = `
            <h4>${summary.startDrawNo}~${summary.endDrawNo}회차 당첨 결과 요약</h4>
            <div class="summary-stats">
                <span class="summary-item total">총 ${summary.totalNumbers}개 번호</span>
                <span class="summary-item first">1등: ${summary.firstPrize}개</span>
                <span class="summary-item second">2등: ${summary.secondPrize}개</span>
                <span class="summary-item third">3등: ${summary.thirdPrize}개</span>
                <span class="summary-item fourth">4등: ${summary.fourthPrize}개</span>
                <span class="summary-item fifth">5등: ${summary.fifthPrize}개</span>
                <span class="summary-item no-win">낙첨: ${summary.noWin}개</span>
            </div>
        `;
        
        this.winningSummary.appendChild(summaryDiv);
    }

    renderWinningSummary(summary) {
        this.winningSummary.innerHTML = '';
        
        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'summary-info';
        
        summaryDiv.innerHTML = `
            <h4>${summary.drawNo}회차 당첨 결과 요약</h4>
            <div class="summary-stats">
                <span class="summary-item total">총 ${summary.totalNumbers}개 번호</span>
                <span class="summary-item first">1등: ${summary.firstPrize}개</span>
                <span class="summary-item second">2등: ${summary.secondPrize}개</span>
                <span class="summary-item third">3등: ${summary.thirdPrize}개</span>
                <span class="summary-item fourth">4등: ${summary.fourthPrize}개</span>
                <span class="summary-item fifth">5등: ${summary.fifthPrize}개</span>
                <span class="summary-item no-win">낙첨: ${summary.noWin}개</span>
            </div>
        `;
        
        this.winningSummary.appendChild(summaryDiv);
    }

    renderWinningResults(results, drawNo) {
        this.winningResults.innerHTML = '';
        
        if (results.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-message';
            emptyMsg.textContent = '확인할 저장된 번호가 없습니다.';
            this.winningResults.appendChild(emptyMsg);
            return;
        }

        // 당첨 등급별로 정렬 (1등부터 낙첨까지)
        const sortedResults = results.sort((a, b) => {
            const prizeOrder = {'1등': 1, '2등': 2, '3등': 3, '4등': 4, '5등': 5, '낙첨': 6};
            return prizeOrder[a.prize] - prizeOrder[b.prize];
        });

        sortedResults.forEach(result => {
            const resultItem = document.createElement('div');
            resultItem.className = `winning-item ${result.prize.replace('등', '-prize')}`;
            
            const numbersDiv = document.createElement('div');
            numbersDiv.className = 'winning-numbers';
            
            // 사용자 번호 표시
            const userNumbers = result.userNumbers.split(',').map(n => parseInt(n.trim()));
            const winningNumbers = result.winningNumbers.split(',').map(n => parseInt(n.trim()));
            
            userNumbers.forEach(number => {
                const numberSpan = document.createElement('span');
                numberSpan.className = 'winning-user-number';
                
                const isMatch = winningNumbers.includes(number);
                const isBonus = number === parseInt(result.bonusNumber) && result.bonusMatch;
                
                if (isMatch) {
                    numberSpan.classList.add('match');
                    numberSpan.classList.add(this.getNumberColorClass(number));
                }
                if (isBonus) {
                    numberSpan.classList.add('bonus');
                    numberSpan.classList.add(this.getNumberColorClass(number));
                }
                
                numberSpan.textContent = number;
                numbersDiv.appendChild(numberSpan);
            });
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'winning-info';
            
            const prizeSpan = document.createElement('div');
            prizeSpan.className = `prize-badge ${result.prize.replace('등', '-prize')}`;
            prizeSpan.textContent = result.prize;
            
            const matchInfo = document.createElement('div');
            matchInfo.className = 'match-info';
            matchInfo.textContent = `${result.matchCount}개 일치${result.bonusMatch && result.matchCount === 5 ? ' + 보너스' : ''}`;
            
            const modeInfo = document.createElement('div');
            modeInfo.className = 'mode-info';
            modeInfo.textContent = result.generationMode === 'random' ? '완전 랜덤' : '일부 선택';
            
            const dateInfo = document.createElement('div');
            dateInfo.className = 'date-info';
            const date = new Date(result.createdAt);
            dateInfo.textContent = date.toLocaleDateString('ko-KR');
            
            // 회차 정보가 있는 경우 표시
            if (result.drawNo) {
                const drawInfo = document.createElement('div');
                drawInfo.className = 'draw-info';
                drawInfo.textContent = `${result.drawNo}회차`;
                infoDiv.appendChild(drawInfo);
            }
            
            infoDiv.appendChild(prizeSpan);
            infoDiv.appendChild(matchInfo);
            infoDiv.appendChild(modeInfo);
            infoDiv.appendChild(dateInfo);
            
            resultItem.appendChild(numbersDiv);
            resultItem.appendChild(infoDiv);
            this.winningResults.appendChild(resultItem);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LottoApp();
});