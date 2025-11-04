let questions = [];
let currentQuestion = 0;
let score = 0;
let userAnswers = [];

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const resultEl = document.getElementById("result");
const progressEl = document.getElementById("progress");

// 讀取 CSV 題庫
fetch('questions.csv')
  .then(response => response.text())
  .then(data => {
    const lines = data.trim().split('\n').slice(1);
    questions = lines.map(line => {
      const parts = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g).map(s => s.replace(/^"|"$/g, ''));
      const [question, ...optionsAndAnswer] = parts;
      const correctAnswer = optionsAndAnswer.pop();
      const options = optionsAndAnswer;
      return { question, options, correctAnswer };
    });

    // 隨機題序
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    showQuestion();
  })
  .catch(error => console.error('載入 CSV 時發生錯誤：', error));

// 顯示題目
function showQuestion() {
  const q = questions[currentQuestion];
  questionEl.textContent = `${currentQuestion + 1}. ${q.question}`;
  optionsEl.innerHTML = "";

  q.options.forEach((opt, index) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.addEventListener("click", () => selectAnswer(index));
    optionsEl.appendChild(btn);
  });

  nextBtn.disabled = true;
  if (progressEl) progressEl.textContent = `第 ${currentQuestion + 1} 題 / 共 ${questions.length} 題`;

  questionEl.classList.remove("fade-in");
  optionsEl.classList.remove("fade-in");
  setTimeout(() => {
    questionEl.classList.add("fade-in");
    optionsEl.classList.add("fade-in");
  }, 50);
}

// 選擇答案
function selectAnswer(index) {
  userAnswers[currentQuestion] = index;
  nextBtn.disabled = false;

  const buttons = optionsEl.querySelectorAll("button");
  buttons.forEach((btn, i) => btn.classList.toggle("selected", i === index));
}

// 下一題
nextBtn.addEventListener("click", () => {
  checkAnswer();
  currentQuestion++;
  if (currentQuestion < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

// 檢查答案
function checkAnswer() {
  const q = questions[currentQuestion];
  const correctIndex = q.correctAnswer.trim().toUpperCase().charCodeAt(0) - 65;
  const buttons = optionsEl.querySelectorAll("button");

  if (userAnswers[currentQuestion] === correctIndex) {
    score++;
    buttons[correctIndex].style.backgroundColor = "#4caf50"; // 綠色
  } else {
    buttons[userAnswers[currentQuestion]].style.backgroundColor = "#f44336"; // 紅色
    buttons[correctIndex].style.backgroundColor = "#4caf50"; // 正確答案綠色
  }
}

// 顯示結果
function showResult() {
  document.getElementById("quiz-box").classList.add("hidden");
  const total = questions.length;
  const percent = Math.round((score / total) * 100);
  resultEl.classList.remove("hidden");
  resultEl.innerHTML = `
    <h2>測驗完成！</h2>
    <p>共 ${total} 題，答對 ${score} 題。</p>
    <h3>得分：${percent} 分 🎉</h3>
    <canvas id="confetti-canvas"></canvas>
    <button id="retry-btn">重新測驗</button>
    <a href='index.html'>回首頁</a>
  `;
  resultEl.classList.add("show");

  startConfetti();

  document.getElementById("retry-btn").addEventListener("click", () => {
    currentQuestion = 0;
    score = 0;
    userAnswers = [];
    resultEl.classList.remove("show");
    resultEl.classList.add("hidden");
    document.getElementById("quiz-box").classList.remove("hidden");

    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    showQuestion();
  });
}

// 🎊 彩帶特效
function startConfetti() {
  const canvas = document.createElement("canvas");
  canvas.id = "confetti";
  canvas.style.position = "fixed";
  canvas.style.top = 0;
  canvas.style.left = 0;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const confettiCount = 150;
  const confetti = [];

  for (let i = 0; i < confettiCount; i++) {
    confetti.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight - window.innerHeight,
      r: Math.random() * 6 + 2,
      d: Math.random() * confettiCount,
      color: `hsl(${Math.random() * 360}, 100%, 50%)`,
      tilt: Math.floor(Math.random() * 10) - 10,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confetti.forEach(c => {
      ctx.beginPath();
      ctx.fillStyle = c.color;
      ctx.moveTo(c.x, c.y);
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2, true);
      ctx.fill();
    });
    update();
    requestAnimationFrame(draw);
  }

  function update() {
    confetti.forEach(c => {
      c.y += Math.cos(c.d) + 1 + c.r / 2;
      c.x += Math.sin(0.5);
      if (c.y > window.innerHeight) {
        c.x = Math.random() * window.innerWidth;
        c.y = -10;
      }
    });
  }

  draw();

  // 幾秒後移除彩帶
  setTimeout(() => {
    canvas.remove();
  }, 6000);
}
