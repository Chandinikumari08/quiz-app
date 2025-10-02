// ---------------------------
// Quiz App Script (Cleaned)
// ---------------------------

// Elements
const loginCard = document.getElementById('login-card');
const quizContainer = document.getElementById('quiz-container');
const usernameInput = document.getElementById('username');
const categorySelect = document.getElementById('category');
const startBtn = document.getElementById('start-btn');
const toggleModeBtn = document.getElementById('toggle-mode');
const welcomeEl = document.getElementById('welcome');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const nextBtn = document.getElementById('next-btn');
const questionNumberEl = document.getElementById('question-number');
const timerEl = document.getElementById('timer');
const resultEl = document.getElementById('result');
const scorePercentageEl = document.getElementById('score-percentage');
const highScoreEl = document.getElementById('high-score');
const restartBtn = document.getElementById('restart-btn');
const leaderboardEl = document.getElementById('leaderboard');
const progressBar = document.getElementById('progress-bar');
const correctSound = new Audio("https://www.soundjay.com/buttons/sounds/button-3.mp3");
const wrongSound = new Audio("https://www.soundjay.com/buttons/sounds/button-10.mp3");

// Confetti canvas
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let confettiParticles = [];

// Questions by difficulty
const questionBank = {
  easy: [
    {question:"What does HTML stand for?", options:["Hyper Text Markup Language","High Text Machine Language","Hyperlink Text Mark Language","Hyper Tool Multi Language"], answer:0},
    {question:"Which tag is used for paragraphs?", options:["<p>","<para>","<paragraph>","<pg>"], answer:0},
    {question:"Which property changes text color in CSS?", options:["color","text-color","font-color","text-style"], answer:0},
    {question:"Which tag is used for images?", options:["<img>","<image>","<pic>","<src>"], answer:0},
    {question:"Which HTML element is used for links?", options:["<a>","<link>","<href>","<url>"], answer:0},
    {question:"How do you make text bold in HTML?", options:["<b>","<strong>","Both","<bold>"], answer:2},
    {question:"Which CSS property changes background color?", options:["background-color","bg-color","color","back-color"], answer:0},
    {question:"Which tag is used for ordered lists?", options:["<ol>","<ul>","<li>","<list>"], answer:0},
    {question:"Which attribute specifies image URL?", options:["src","href","link","img"], answer:0},
    {question:"Which HTML tag defines a footer?", options:["<footer>","<bottom>","<foot>","<section>"], answer:0}
  ],
  medium: [
    {question:"CSS property for font size?", options:["font-style","font-size","text-size","text-style"], answer:1},
    {question:"Select element with id 'demo'?", options:["#demo","demo","*demo","#"], answer:0},
    {question:"CSS property for letter spacing?", options:["letter-spacing","word-spacing","text-spacing","font-spacing"], answer:0},
    {question:"Add space inside element?", options:["margin","padding","border","spacing"], answer:1},
    {question:"Opacity in CSS?", options:["opacity","transparent","visibility","filter"], answer:0},
    {question:"Rounded corners in CSS?", options:["border-radius","border-round","corner-radius","border-style"], answer:0},
    {question:"Pseudo-class for hover?", options:[":hover",":focus",":active",":hovered"], answer:0},
    {question:"Property for stacking order?", options:["z-index","stack-order","position","order"], answer:0},
    {question:"Property to hide overflow?", options:["overflow","clip","hidden","scroll"], answer:0},
    {question:"Align items vertically in flex?", options:["align-items","justify-content","align-self","vertical-align"], answer:0}
  ],
  hard: [
    {question:"Default CSS position value?", options:["static","relative","absolute","fixed"], answer:0},
    {question:"Which pseudo-element for first letter?", options:["::first-letter","::first-line","::before","::after"], answer:0},
    {question:"Property controls flex growth?", options:["flex-grow","flex-shrink","flex-basis","flex"], answer:0},
    {question:"CSS function to create gradients?", options:["linear-gradient","gradient","radial","conic-gradient"], answer:0},
    {question:"Smooth scrolling property?", options:["scroll-behavior","scroll-smooth","scroll-top","scroll-animation"], answer:0},
    {question:"CSS variable usage?", options:["var(--name)","--name","setVar","css-var"], answer:0},
    {question:"Grid column gap property?", options:["column-gap","grid-gap","gap","spacing"], answer:2},
    {question:"Visibility but keeps space?", options:["visibility","display","opacity","hidden"], answer:0},
    {question:"Multiple shadows in CSS?", options:["box-shadow","text-shadow","shadow-multiple","multi-shadow"], answer:0},
    {question:"Flex wrapping behavior?", options:["flex-wrap","flex-flow","flex-direction","wrap"], answer:0}
  ]
};

// Quiz variables
let questions=[], currentQuestion=0, score=0, timer, timeLeft=15;
let currentUser="", currentCategory="";

// -----------------
// Dark/Light Mode
// -----------------
toggleModeBtn.addEventListener('click', ()=>document.body.classList.toggle('dark-mode'));

// -----------------
// Start Quiz
// -----------------
startBtn.addEventListener('click', () => {
  const name = usernameInput.value.trim();
  const category = categorySelect.value;
  if(!name){ alert("Enter your name!"); return; }

  currentUser = name;
  currentCategory = category;

  loginCard.classList.add('hide');
  quizContainer.classList.remove('hide');

  // Only show name
  welcomeEl.textContent = `Hello ${name}!`;

  // Pick 10 random questions
  questions = [...questionBank[category]].sort(()=>Math.random()-0.5).slice(0,10);
  currentQuestion = 0;
  score = 0;

  showQuestion();
  startTimer();
});

// -----------------
// Show Question
// -----------------
function showQuestion(){
  const q = questions[currentQuestion];
  questionEl.textContent = q.question;
  optionsEl.innerHTML = '';
  q.options.forEach((opt,i)=>{
    const btn = document.createElement('button');
    btn.textContent = opt;
    btn.addEventListener('click', ()=> selectOption(i,btn));
    optionsEl.appendChild(btn);
  });
  questionNumberEl.textContent = `Question ${currentQuestion+1} / ${questions.length}`;
  progressBar.style.width = `${(currentQuestion/questions.length)*100}%`;
  nextBtn.disabled = true;
  nextBtn.classList.remove('show');
  timeLeft = 15;
  timerEl.textContent = `Time: ${timeLeft}s`;
}

// -----------------
// Select Option
// -----------------
function selectOption(selectedIndex, btn){
  Array.from(optionsEl.children).forEach(b=>b.disabled=true);
  const correctIndex = questions[currentQuestion].answer;
  if(selectedIndex === correctIndex){ btn.classList.add('correct'); correctSound.play(); score++; }
  else { btn.classList.add('wrong'); wrongSound.play(); optionsEl.children[correctIndex].classList.add('correct'); }
  nextBtn.disabled = false;
  nextBtn.classList.add('show');
  clearInterval(timer);
}

// -----------------
// Timer
// -----------------
function startTimer(){
  timer = setInterval(()=>{
    timeLeft--;
    timerEl.textContent = `Time: ${timeLeft}s`;
    if(timeLeft <= 0){ clearInterval(timer); autoNext(); }
  },1000);
}

function autoNext(){
  Array.from(optionsEl.children).forEach(b=>b.disabled=true);
  optionsEl.children[questions[currentQuestion].answer].classList.add('correct');
  nextBtn.disabled = false;
  nextBtn.classList.add('show');
}

// -----------------
// Next Button
// -----------------
nextBtn.addEventListener('click', ()=>{
  currentQuestion++;
  if(currentQuestion<questions.length){ showQuestion(); startTimer(); }
  else{ endQuiz(); }
});

// -----------------
// End Quiz
// -----------------
function endQuiz(){
  clearInterval(timer);
  questionEl.textContent = '';
  optionsEl.innerHTML = '';
  nextBtn.style.display='none';
  timerEl.style.display='none';
  questionNumberEl.style.display='none';
  progressBar.style.width='100%';
  resultEl.classList.remove('hide');

  const finalPercent = Math.round((score/questions.length)*100);
  scorePercentageEl.textContent = `Score: ${finalPercent}%`;

  // High score only
  let users = JSON.parse(localStorage.getItem('users')||'{}');
  if(!users[currentUser] || finalPercent > users[currentUser]){
    users[currentUser] = finalPercent;
    localStorage.setItem('users', JSON.stringify(users));
  }
  const highScore = Math.max(...Object.values(users));
  highScoreEl.textContent = `High Score: ${highScore}%`;
  displayLeaderboard();
  launchConfetti();
}

// -----------------
// Restart
// -----------------
restartBtn.addEventListener('click', ()=>{
  loginCard.classList.remove('hide');
  quizContainer.classList.add('hide');
  nextBtn.style.display='block';
  timerEl.style.display='block';
  questionNumberEl.style.display='block';
  resultEl.classList.add('hide');
});

// -----------------
// Leaderboard
// -----------------
function displayLeaderboard(){
  leaderboardEl.innerHTML = '';
  let users = JSON.parse(localStorage.getItem('users')||'{}');
  if(Object.keys(users).length === 0) return;
  const highScore = Math.max(...Object.values(users));
  const li = document.createElement('li');
  li.textContent = `High Score: ${highScore}%`;
  leaderboardEl.appendChild(li);
}

// -----------------
// Confetti
// -----------------
function launchConfetti(){
  confettiParticles = [];
  for(let i=0;i<150;i++){
    confettiParticles.push({
      x: Math.random()*canvas.width,
      y: Math.random()*canvas.height-canvas.height,
      r: Math.random()*6+4,
      d: Math.random()*150+50,
      color: `hsl(${Math.random()*360},100%,50%)`,
      tilt: Math.random()*10-10
    });
  }
  requestAnimationFrame(updateConfetti);
}

function updateConfetti(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  confettiParticles.forEach(p=>{
    ctx.beginPath();
    ctx.fillStyle=p.color;
    ctx.fillRect(p.x,p.y,p.r,p.r*0.4);
    ctx.closePath();
    p.y += Math.cos(0.01*p.d)+1+p.r/2;
    p.x += Math.sin(0.01*p.d);
    if(p.y>canvas.height) p.y=-10;
  });
  if(confettiParticles.length>0) requestAnimationFrame(updateConfetti);
}
