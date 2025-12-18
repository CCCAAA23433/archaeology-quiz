let questions = []; 
let availableQuestions = []; 
let currentQuestion = {}; 
let acceptingAnswers = false; 

// DOM 요소 가져오기
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const startBtn = document.getElementById('start-btn');

const questionText = document.getElementById('question-text');
const questionType = document.getElementById('question-type-text');
const answerArea = document.getElementById('answer-area');
const feedbackModal = document.getElementById('feedback-modal');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackMessage = document.getElementById('feedback-message');

// 1. JSON 불러오기 (게임 시작은 하지 않고 대기)
fetch('questions.json')
    .then(res => res.json())
    .then(loadedQuestions => {
        questions = loadedQuestions;
        // 데이터 로드 완료 후 버튼 활성화 등의 처리를 할 수 있음
    })
    .catch(err => {
        console.error("JSON 로드 실패:", err);
        alert("문제를 불러오는데 실패했습니다. (Live Server 확인 필요)");
    });

// 2. 시작 버튼 클릭 이벤트
startBtn.addEventListener('click', () => {
    // 시작 화면 숨기고 게임 화면 보여주기
    startScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    startGame();
});

// 3. 키보드 이벤트 (엔터키 처리)
document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        // A. 시작 화면이 떠 있다면 -> 게임 시작
        if (!startScreen.classList.contains('hidden')) {
            startBtn.click(); // 버튼 클릭과 동일한 효과
        }
        // B. 피드백(정답/오답) 창이 떠 있다면 -> 다음 문제로
        else if (!feedbackModal.classList.contains('hidden')) {
            nextQuestion();
        }
    }
});

function startGame() {
    availableQuestions = [...questions]; // 문제 복사
    getNewQuestion();
}

function getNewQuestion() {
    feedbackModal.classList.add('hidden');

    if (availableQuestions.length === 0) {
        // 게임 종료 처리
        questionText.innerHTML = "모든 문제를 다 풀었습니다!<br>수고하셨습니다.";
        answerArea.innerHTML = '<button class="choice-btn" onclick="location.reload()">처음으로 돌아가기</button>';
        questionType.innerText = "완료";
        return;
    }

    const questionIndex = Math.floor(Math.random() * availableQuestions.length);
    currentQuestion = availableQuestions[questionIndex];
    
    questionText.innerText = currentQuestion.question;
    
    if (currentQuestion.type === 'choice') {
        renderChoiceQuestion();
    } else {
        renderTextQuestion();
    }

    availableQuestions.splice(questionIndex, 1);
    acceptingAnswers = true;
}

// 화면 6: 객관식 렌더링
function renderChoiceQuestion() {
    questionType.innerText = "객관식의 경우";
    answerArea.innerHTML = ''; 

    currentQuestion.options.forEach(choice => {
        const button = document.createElement('button');
        button.innerText = choice;
        button.classList.add('choice-btn');
        button.addEventListener('click', () => checkAnswer(choice));
        answerArea.appendChild(button);
    });
}

// 화면 7: 주관식 렌더링
function renderTextQuestion() {
    questionType.innerText = "주관식의 경우";
    answerArea.innerHTML = ''; 

    const input = document.createElement('input');
    input.type = 'text';
    input.classList.add('input-box');
    input.placeholder = "답안 작성란";
    input.id = 'text-answer';
    
    input.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            checkAnswer(input.value);
        }
    });

    const submitBtn = document.createElement('button');
    submitBtn.innerText = '제출하기';
    submitBtn.classList.add('submit-btn');
    submitBtn.addEventListener('click', () => checkAnswer(input.value));

    answerArea.appendChild(input);
    answerArea.appendChild(submitBtn);

    setTimeout(() => {
        input.focus();
    }, 10);
}

function checkAnswer(userAnswer) {
    if (!acceptingAnswers) return;
    acceptingAnswers = false;

    const cleanUserAnswer = userAnswer ? userAnswer.toString().trim() : "";
    const cleanCorrectAnswer = currentQuestion.answer.toString().trim();

    let isCorrect = (cleanUserAnswer === cleanCorrectAnswer);

    showFeedback(isCorrect, cleanCorrectAnswer);
}

function showFeedback(isCorrect, correctAnswer) {
    feedbackModal.classList.remove('hidden');

    if (isCorrect) {
        feedbackTitle.innerText = "정답입니다! 🎉";
        feedbackTitle.style.color = "green";
        feedbackMessage.innerText = "훌륭한 고고학 지식이네요.";
    } else {
        feedbackTitle.innerText = "오답입니다 😢";
        feedbackTitle.style.color = "red";
        feedbackMessage.innerHTML = `정답은 <strong>[${correctAnswer}]</strong> 입니다.`;
    }
}

function nextQuestion() {
    getNewQuestion();
}