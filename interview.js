let sessionId = localStorage.getItem('sessionId') || '';
const API_BASE = window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : '/api';

function generateNewSession() {
    const newId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('sessionId', newId);
    return newId;
}

if (!sessionId) sessionId = generateNewSession();

async function loadQuestion(answer = '') {
    const nextBtn = document.getElementById('nextBtn');
    const questionText = document.getElementById('questionText');
    
    nextBtn.disabled = true;
    nextBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> التحميل...';
    
    console.log('🔥 ', { sessionId, answer: answer ? answer.substring(0,30)+'...' : 'NO ANSWER' });
    
    try {
        const response = await fetch(`${API_BASE}/ai-interview`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                sessionId, 
                answer: answer || '',  // 👈 مهم جداً
                jobRole: 'frontend' 
            })
        });
        
        const data = await response.json();
        console.log('✅ ', data);
        
        document.getElementById('questionText').textContent = data.question;
        document.getElementById('progressFill').style.width = `${(data.current / 8) * 100}%`;
        document.getElementById('questionCounter').textContent = `${data.current} / 8`;
        
        document.getElementById('questionFeedback').textContent = data.feedback;
        document.getElementById('questionFeedback').classList.remove('hidden');
        
        if (data.mode === 'complete') {
            document.getElementById('interview').classList.add('hidden');
            document.getElementById('resultsScreen').classList.remove('hidden');
        }
        
    } catch (error) {
        console.error('خطأ:', error);
    } finally {
        nextBtn.disabled = false;
        nextBtn.innerHTML = '<i class="fas fa-arrow-left"></i> التالي';
        document.getElementById('answerInput').value = '';
    }
}

function restartInterview() {
    localStorage.removeItem('sessionId');
    window.location.reload();
}

// Events
document.getElementById('nextBtn').addEventListener('click', async () => {
    const answer = document.getElementById('answerInput').value.trim();
    
    if (!answer) {
        alert('اكتب إجابتك!');
        return;
    }
    
    await loadQuestion(answer);  // 👈 يبعت الإجابة
});

const answerInput = document.getElementById('answerInput');
const charsCount = document.getElementById('charsCount');
const nextBtn = document.getElementById('nextBtn');

answerInput.addEventListener('input', () => {
    const length = answerInput.value.length;
    charsCount.textContent = `${length} / 1000`;
    nextBtn.disabled = length === 0;
});

answerInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') nextBtn.click();
});

// ابدأ
loadQuestion();

