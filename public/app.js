// State management
let state = {
    referenceText: '',
    userInput: '',
    startTime: null,
    endTime: null,
    timerInterval: null,
    timerDuration: 60,
    timeRemaining: 60,
    isActive: false,
    errors: 0,
    correctChars: 0,
    totalChars: 0,
    highlightEnabled: true,
    performanceData: []
};

// DOM Elements
const elements = {
    textSelect: document.getElementById('textSelect'),
    changeTest: document.getElementById('changeTest'),
    timerInput: document.getElementById('timerInput'),
    startBtn: document.getElementById('startBtn'),
    resetBtn: document.getElementById('resetBtn'),
    highlightToggle: document.getElementById('highlightToggle'),
    referenceText: document.getElementById('referenceText'),
    typingInput: document.getElementById('typingInput'),
    timeDisplay: document.getElementById('timeDisplay'),
    wpmDisplay: document.getElementById('wpmDisplay'),
    accuracyDisplay: document.getElementById('accuracyDisplay'),
    errorsDisplay: document.getElementById('errorsDisplay'),
    progressFill: document.getElementById('progressFill'),
    resultsModal: document.getElementById('resultsModal'),
    closeModal: document.getElementById('closeModal'),
    performanceChart: document.getElementById('performanceChart')
};

// Initialize
async function init() {
    await loadText();
    setupEventListeners();
    drawPerformanceChart();
}

// Load text from API
async function loadText() {
    try {
        const textId = elements.textSelect.value;
        const response = await fetch(`/api/texts/${textId}`);
        const data = await response.json();
        state.referenceText = data.text;
        displayReferenceText();
    } catch (error) {
        console.error('Error loading text:', error);
        state.referenceText = 'Failed to load text. Please refresh the page.';
        displayReferenceText();
    }
}

// Display reference text
function displayReferenceText() {
    elements.referenceText.innerHTML = state.referenceText
        .split('')
        .map((char, index) => `<span class="char" data-index="${index}">${char}</span>`)
        .join('');
}

// Setup event listeners
function setupEventListeners() {
    elements.changeTest.addEventListener('click', async () => {
        if (state.isActive) {
            if (!confirm('This will reset your current test. Continue?')) return;
        }
        await loadText();
        resetTest();
    });

    elements.startBtn.addEventListener('click', startTest);
    elements.resetBtn.addEventListener('click', resetTest);
    elements.highlightToggle.addEventListener('change', (e) => {
        state.highlightEnabled = e.target.checked;
        updateHighlighting();
    });

    elements.typingInput.addEventListener('input', handleTyping);
    elements.closeModal.addEventListener('click', () => {
        elements.resultsModal.classList.remove('show');
        resetTest();
    });

    elements.timerInput.addEventListener('change', (e) => {
        state.timerDuration = parseInt(e.target.value) || 60;
        state.timeRemaining = state.timerDuration;
        updateTimeDisplay();
    });
}

// Start test
function startTest() {
    if (state.isActive) return;

    state.isActive = true;
    state.startTime = Date.now();
    state.timeRemaining = state.timerDuration;

    elements.typingInput.disabled = false;
    elements.typingInput.value = '';
    elements.typingInput.focus();
    elements.startBtn.disabled = true;
    elements.textSelect.disabled = true;
    elements.timerInput.disabled = true;

    startTimer();
}

// Start timer
function startTimer() {
    state.timerInterval = setInterval(() => {
        state.timeRemaining--;
        updateTimeDisplay();

        if (state.timeRemaining <= 0) {
            endTest();
        }
    }, 1000);
}

// Handle typing
function handleTyping(e) {
    if (!state.isActive) return;

    state.userInput = e.target.value;
    state.totalChars = state.userInput.length;

    updateHighlighting();
    updateStats();
    checkCompletion();
}

// Update highlighting
function updateHighlighting() {
    const chars = elements.referenceText.querySelectorAll('.char');
    state.errors = 0;
    state.correctChars = 0;

    chars.forEach((char, index) => {
        char.classList.remove('correct', 'incorrect', 'current');

        if (index < state.userInput.length) {
            if (state.userInput[index] === state.referenceText[index]) {
                if (state.highlightEnabled) {
                    char.classList.add('correct');
                }
                state.correctChars++;
            } else {
                if (state.highlightEnabled) {
                    char.classList.add('incorrect');
                }
                state.errors++;
            }
        } else if (index === state.userInput.length) {
            char.classList.add('current');
        }
    });

    // Update progress
    const progress = (state.userInput.length / state.referenceText.length) * 100;
    elements.progressFill.style.width = `${Math.min(progress, 100)}%`;
}

// Update stats
function updateStats() {
    // Calculate WPM
    const timeElapsed = (Date.now() - state.startTime) / 1000 / 60; // in minutes
    const wordsTyped = state.correctChars / 5; // Standard: 5 chars = 1 word
    const wpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;

    // Calculate accuracy
    const accuracy = state.totalChars > 0
        ? Math.round((state.correctChars / state.totalChars) * 100)
        : 100;

    elements.wpmDisplay.textContent = wpm;
    elements.accuracyDisplay.textContent = `${accuracy}%`;
    elements.errorsDisplay.textContent = state.errors;

    // Store performance data point
    if (state.isActive && Date.now() - state.startTime > 1000) {
        const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
        if (elapsed % 2 === 0) { // Record every 2 seconds
            const lastPoint = state.performanceData[state.performanceData.length - 1];
            if (!lastPoint || lastPoint.time !== elapsed) {
                state.performanceData.push({
                    time: elapsed,
                    wpm: wpm,
                    accuracy: accuracy
                });
                drawPerformanceChart();
            }
        }
    }
}

// Update time display
function updateTimeDisplay() {
    elements.timeDisplay.textContent = `${state.timeRemaining}s`;
}

// Check completion
function checkCompletion() {
    if (state.userInput.length >= state.referenceText.length) {
        endTest();
    }
}

// End test
function endTest() {
    if (!state.isActive) return;

    state.isActive = false;
    state.endTime = Date.now();
    clearInterval(state.timerInterval);

    elements.typingInput.disabled = true;
    elements.startBtn.disabled = false;
    elements.textSelect.disabled = false;
    elements.timerInput.disabled = false;

    showResults();
}

// Show results
function showResults() {
    const timeElapsed = (state.endTime - state.startTime) / 1000 / 60; // in minutes
    const wordsTyped = state.correctChars / 5;
    const wpm = Math.round(wordsTyped / timeElapsed);
    const accuracy = state.totalChars > 0
        ? Math.round((state.correctChars / state.totalChars) * 100)
        : 100;

    document.getElementById('finalWpm').textContent = wpm;
    document.getElementById('finalAccuracy').textContent = `${accuracy}%`;
    document.getElementById('finalErrors').textContent = state.errors;
    document.getElementById('finalChars').textContent = state.totalChars;

    elements.resultsModal.classList.add('show');
}

// Reset test
function resetTest() {
    clearInterval(state.timerInterval);

    state.userInput = '';
    state.startTime = null;
    state.endTime = null;
    state.timerInterval = null;
    state.timeRemaining = state.timerDuration;
    state.isActive = false;
    state.errors = 0;
    state.correctChars = 0;
    state.totalChars = 0;
    state.performanceData = [];

    elements.typingInput.value = '';
    elements.typingInput.disabled = true;
    elements.startBtn.disabled = false;
    elements.textSelect.disabled = false;
    elements.timerInput.disabled = false;
    elements.progressFill.style.width = '0%';

    updateTimeDisplay();
    elements.wpmDisplay.textContent = '0';
    elements.accuracyDisplay.textContent = '100%';
    elements.errorsDisplay.textContent = '0';

    displayReferenceText();
    drawPerformanceChart();
}

// Draw performance chart
function drawPerformanceChart() {
    const canvas = elements.performanceChart;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = canvas.offsetHeight;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (state.performanceData.length < 2) {
        ctx.fillStyle = '#999';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Performance data will appear as you type...', width / 2, height / 2);
        return;
    }

    // Setup
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;
    const maxWpm = Math.max(...state.performanceData.map(d => d.wpm), 100);
    const maxTime = Math.max(...state.performanceData.map(d => d.time), 60);

    // Draw axes
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw WPM line
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    ctx.beginPath();

    state.performanceData.forEach((point, index) => {
        const x = padding + (point.time / maxTime) * graphWidth;
        const y = height - padding - (point.wpm / maxWpm) * graphHeight;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }

        // Color code by accuracy
        const color = getAccuracyColor(point.accuracy);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.stroke();

    // Labels
    ctx.fillStyle = '#333';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WPM', 5, 20);
    ctx.textAlign = 'right';
    ctx.fillText('Time (s)', width - 5, height - 5);
}

// Get accuracy color
function getAccuracyColor(accuracy) {
    if (accuracy >= 96) return '#28a745';
    if (accuracy >= 86) return '#90ee90';
    if (accuracy >= 76) return '#ffeb3b';
    if (accuracy >= 66) return '#ffa500';
    if (accuracy >= 51) return '#ff6347';
    return '#dc3545';
}

// Initialize app
init();
