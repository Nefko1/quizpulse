const app = document.getElementById('app');
const topbar = document.getElementById('topbar');
const toastEl = document.getElementById('toast');

const icons = {
  bolt: '⚡',
  quiz: '◈',
  users: '◉',
  trophy: '🏆',
  rocket: '✦',
  spark: '✧',
  check: '✓',
  arrow: '→',
};

const defaultQuiz = {
  title: 'Мир технологий',
  description: 'Быстрая интерактивная викторина для учебного мероприятия.',
  code: '5824',
  questions: [
    {
      text: 'Какой протокол обычно используют для мгновенного обмена событиями в веб-приложениях?',
      options: ['HTTP/1.1', 'WebSocket', 'FTP', 'SMTP'],
      correct: 1,
    },
    {
      text: 'Как называется модель хранения данных в браузере для небольших локальных настроек?',
      options: ['LocalStorage', 'Terminal', 'Docker', 'Postman'],
      correct: 0,
    },
    {
      text: 'Что из этого лучше всего описывает MVP?',
      options: ['Полная версия без ограничений', 'Минимальный полезный продукт', 'Макет без сценариев', 'Сервер без интерфейса'],
      correct: 1,
    },
  ],
};

const state = {
  screen: 'landing',
  user: { name: 'Артём Комаров', initials: 'АК' },
  quiz: JSON.parse(localStorage.getItem('quizpulse_quiz') || 'null') || defaultQuiz,
  playerName: localStorage.getItem('quizpulse_player') || 'Марина',
  currentQuestion: 0,
  score: 0,
  selectedAnswer: null,
  answerLocked: false,
  joined: false,
  hostStarted: false,
};

function saveQuiz() {
  localStorage.setItem('quizpulse_quiz', JSON.stringify(state.quiz));
}

function iconLogo() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>`;
}

function renderTopbar() {
  const isLanding = state.screen === 'landing';
  topbar.innerHTML = `
    <div class="topbar-inner">
      <button class="brand" onclick="go('landing')" aria-label="На главную">
        <span class="brand-mark">${iconLogo()}</span>
        <span>QuizPulse</span>
      </button>
      <nav class="nav">
        ${isLanding ? `
          <button class="nav-link nav-important" onclick="go('join')">Присоединиться</button>
          <button class="btn btn-primary btn-sm" onclick="go('login')">Войти</button>
        ` : `
          <button class="nav-link ${state.screen === 'dashboard' ? 'active' : ''}" onclick="go('dashboard')">Мои викторины</button>
          <button class="nav-link" onclick="go('join')">Войти по коду</button>
          <button class="nav-link ${state.screen === 'profile' ? 'active' : ''}" onclick="go('profile')">Профиль</button>
          <span class="avatar">${state.user.initials}</span>
        `}
      </nav>
    </div>`;
}

function pageHead(title, description, action = '') {
  return `<div class="page-head"><div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

function renderLanding() {
  return `
    <section class="hero">
      <div>
        <div class="eyebrow"><span class="dot"></span> Веб-приложение для интерактивных опросов</div>
        <h1>Вовлекайте аудиторию с первого вопроса.</h1>
        <p>QuizPulse помогает проводить викторины, квизы и быстрые опросы в реальном времени. Создайте комнату, отправьте код участникам и наблюдайте за результатами на одном экране.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="go('dashboard')">Создать викторину <span>${icons.arrow}</span></button>
          <button class="btn btn-secondary" onclick="go('join')">Войти по коду комнаты</button>
        </div>
        <div class="trust-row">
          <span class="trust-item"><span class="trust-icon">✓</span> Простая организация</span>
          <span class="trust-item"><span class="trust-icon">↯</span> Живые ответы</span>
          <span class="trust-item"><span class="trust-icon">★</span> Рейтинг участников</span>
        </div>
      </div>
      <div class="hero-preview">
        <div class="preview-card">
          <div class="preview-head"><span>Викторина · Мир технологий</span><span class="live-pill"><b></b> 24 онлайн</span></div>
          <div class="preview-question">Какой протокол используют для обмена событиями в реальном времени?</div>
          <div class="mini-answers">
            <div class="mini-answer">A · HTTP</div>
            <div class="mini-answer selected">B · WebSocket</div>
            <div class="mini-answer">C · FTP</div>
            <div class="mini-answer">D · SMTP</div>
          </div>
          <div class="mini-bottom"><span>Вопрос 1 из 3</span><span>00:18</span></div>
          <div class="pulse-orb"></div>
        </div>
      </div>
    </section>
    <section>
      <h2 class="section-title">Всё главное — в одном понятном сценарии</h2>
      <p class="section-subtitle">Сервис показывает, как может выглядеть минимальный полезный продукт для живых квизов и опросов.</p>
      <div class="feature-grid">
        <article class="card"><div class="feature-icon">${icons.rocket}</div><h3>Создание викторины</h3><p>Организатор добавляет вопросы, варианты ответов и правильные варианты в одном интерфейсе.</p></article>
        <article class="card"><div class="feature-icon">${icons.users}</div><h3>Комната по коду</h3><p>Участники вводят короткий код и подключаются к игре с телефона или ноутбука.</p></article>
        <article class="card"><div class="feature-icon">${icons.trophy}</div><h3>Результаты и рейтинг</h3><p>После ответов система показывает баллы, места участников и финальную таблицу лидеров.</p></article>
      </div>
    </section>`;
}

function renderLogin() {
  return `<section class="auth-wrap"><div class="card auth-card"><div class="auth-logo">${iconLogo()}</div><h1>С возвращением</h1><p>Войдите, чтобы создавать викторины и просматривать историю проведённых игр.</p><div class="field"><label>Электронная почта</label><input type="email" placeholder="artem@example.ru" /></div><div class="field"><label>Пароль</label><input type="password" placeholder="Введите пароль" /></div><button class="btn btn-primary" style="width:100%;margin-top:20px" onclick="go('dashboard')">Войти в аккаунт</button><div class="auth-footer">Нет аккаунта? <button class="text-btn" onclick="go('register')">Создать за минуту</button></div></div></section>`;
}

function renderRegister() {
  return `<section class="auth-wrap"><div class="card auth-card"><div class="auth-logo">${iconLogo()}</div><h1>Создайте аккаунт</h1><p>Начните проводить интерактивные квизы уже сегодня.</p><div class="field"><label>Ваше имя</label><input id="regName" placeholder="Артём Комаров" /></div><div class="field"><label>Электронная почта</label><input type="email" placeholder="artem@example.ru" /></div><div class="field"><label>Пароль</label><input type="password" placeholder="Придумайте пароль" /></div><button class="btn btn-primary" style="width:100%;margin-top:20px" onclick="registerUser()">Создать аккаунт</button><div class="auth-footer">Уже зарегистрированы? <button class="text-btn" onclick="go('login')">Войти</button></div></div></section>`;
}

function renderDashboard() {
  const quiz = state.quiz;
  return `
    ${pageHead('Мои викторины', 'Создавайте новые сценарии и запускайте их для аудитории.', `<button class="btn btn-primary" onclick="go('create')">+ Новая викторина</button>`)}
    <div class="dashboard-grid">
      <section>
        <div class="stat-grid">
          <div class="metric-card"><span class="metric-label">Создано викторин</span><strong>04</strong><span class="trend">+1 за эту неделю</span></div>
          <div class="metric-card"><span class="metric-label">Всего участников</span><strong>128</strong><span class="trend">+18% к прошлому месяцу</span></div>
          <div class="metric-card"><span class="metric-label">Средняя вовлечённость</span><strong>86%</strong><span class="trend">Высокий показатель</span></div>
        </div>
        <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px"><div><h3 style="margin:0">Последние викторины</h3><p class="muted small" style="margin:5px 0 0">Продолжайте редактирование или запускайте новую комнату.</p></div><button class="text-btn" onclick="go('create')">Создать ещё</button></div><div class="quiz-list">
          <div class="quiz-row"><div class="quiz-title"><span class="quiz-badge is-blue">⚡</span><div><strong>${quiz.title}</strong><span>${quiz.questions.length} вопроса · обновлено только что</span></div></div><div style="display:flex;gap:8px"><button class="btn btn-soft btn-sm" onclick="go('create')">Редактировать</button><button class="btn btn-primary btn-sm" onclick="go('lobby')">Запустить</button></div></div>
          <div class="quiz-row"><div class="quiz-title"><span class="quiz-badge is-cyan">◎</span><div><strong>Города и страны</strong><span>8 вопросов · проведена 14 июня</span></div></div><div style="display:flex;gap:8px"><button class="btn btn-soft btn-sm" onclick="notify('Это демонстрационный прототип')">Открыть</button></div></div>
          <div class="quiz-row"><div class="quiz-title"><span class="quiz-badge is-violet">◈</span><div><strong>Кино на вечер</strong><span>6 вопросов · проведена 10 июня</span></div></div><div style="display:flex;gap:8px"><button class="btn btn-soft btn-sm" onclick="notify('Это демонстрационный прототип')">Открыть</button></div></div>
        </div></div>
      </section>
      <aside class="side-stack">
        <section class="card room-code"><div class="small">Демо-комната</div><div class="code">${quiz.code}</div><div class="room-meta"><span>Пример для презентации</span><button class="btn btn-secondary btn-sm" onclick="go('lobby')">Открыть</button></div></section>
        <section class="card"><h3 style="margin-top:0">Как провести квиз?</h3><div class="step"><span class="step-number">1</span><div><strong>Создайте вопросы</strong><p>Подготовьте короткие и понятные задания.</p></div></div><div class="step"><span class="step-number">2</span><div><strong>Отправьте код</strong><p>Участники подключаются с любого устройства.</p></div></div><div class="step"><span class="step-number">3</span><div><strong>Запустите игру</strong><p>Следите за ответами и рейтингом.</p></div></div></section>
      </aside>
    </div>`;
}

function renderCreate() {
  const q = state.quiz.questions[0];
  return `
    ${pageHead('Создание викторины', 'Заполните базовые данные — этого достаточно, чтобы запустить первую комнату.', `<button class="btn btn-secondary" onclick="go('dashboard')">← Назад</button>`)}
    <div class="form-layout">
      <section class="card form-card"><h2>Настройки</h2><p class="hint">Держим интерфейс простым: название, описание и один вопрос для демонстрации сценария.</p>
        <div class="field"><label>Название викторины</label><input id="quizTitle" placeholder="${escapeHtml(state.quiz.title)}" /></div>
        <div class="field"><label>Краткое описание</label><textarea id="quizDescription" placeholder="${escapeHtml(state.quiz.description)}"></textarea></div>
        <div class="field"><label>Тип доступа</label><select><option>По коду комнаты</option><option>Только для зарегистрированных участников</option></select></div>
        <div class="divider"></div><div class="small muted">После сохранения система сгенерирует код комнаты и откроет экран ожидания участников.</div>
      </section>
      <section class="card form-card"><h2>Первый вопрос</h2><p class="hint">Для MVP достаточно текстовых вопросов с одним правильным вариантом ответа.</p>
        <div class="field"><label>Текст вопроса</label><textarea id="questionText" placeholder="${escapeHtml(q.text)}"></textarea></div>
        <div class="field"><label>Варианты ответа</label>
          ${q.options.map((option,i)=>`<div class="choice-row"><input id="opt${i}" placeholder="${escapeHtml(option)}" /><span class="correct">${i===q.correct?'✓ Верный ответ':'Вариант '+String.fromCharCode(65+i)}</span></div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:22px"><button class="btn btn-secondary" onclick="notify('В полном сервисе здесь можно добавить ещё вопросы')">+ Добавить вопрос</button><button class="btn btn-primary" onclick="saveCreatedQuiz()">Сохранить и создать комнату</button></div>
      </section>
    </div>`;
}

function renderLobby() {
  const chips = ['Марина', 'Илья', 'София', 'Максим', 'Лена', 'Алексей', 'Дарья', 'Дима'];
  return `
    ${pageHead('Комната готова к запуску', 'Передайте участникам код — они смогут подключиться за несколько секунд.', `<button class="btn btn-secondary" onclick="go('dashboard')">Сохранить и выйти</button>`)}
    <div class="lobby-grid">
      <section class="lobby-code"><div class="code-label">Код комнаты</div><h1>${state.quiz.code}</h1><p>Участники открывают страницу «Войти по коду», вводят номер комнаты и своё имя.</p><div class="player-cloud">${chips.map((name,i)=>`<span class="player-chip"><span class="mini-avatar">${name[0]}</span>${name}</span>`).join('')}</div><div style="margin-top:29px"><button class="btn btn-primary" onclick="startHostGame()">Начать викторину <span>${icons.arrow}</span></button></div></section>
      <section class="card lobby-steps"><h2 style="margin:0;letter-spacing:-.04em">Проверка перед стартом</h2><p class="hint">Демонстрационный экран ведущего показывает, как будет проходить сессия.</p><div class="step"><span class="step-number">✓</span><div><strong>Викторина создана</strong><p>${escapeHtml(state.quiz.title)} · ${state.quiz.questions.length} вопроса</p></div></div><div class="step"><span class="step-number">✓</span><div><strong>Комната открыта</strong><p>Код ${state.quiz.code} уже доступен участникам.</p></div></div><div class="step"><span class="step-number">${icons.users}</span><div><strong>Участники подключаются</strong><p>В демо показан пример подключения участников к комнате по коду.</p></div></div><div class="step"><span class="step-number">${icons.rocket}</span><div><strong>Можно запускать</strong><p>После старта первый вопрос появится у всех подключённых пользователей одновременно.</p></div></div></section>
    </div>`;
}

function renderHost() {
  const q = state.quiz.questions[state.currentQuestion];
  const isLast = state.currentQuestion === state.quiz.questions.length - 1;
  return `
    <section class="game-shell">
      <div class="game-top"><span class="eyebrow"><span class="dot"></span> Экран ведущего · комната ${state.quiz.code}</span><div class="game-progress"><span style="width:${((state.currentQuestion+1)/state.quiz.questions.length)*100}%"></span></div><span class="timer">00:24</span></div>
      <div class="question-card"><div class="question-meta"><span>Вопрос ${state.currentQuestion+1} из ${state.quiz.questions.length}</span><span>Ответили: 8 из 12</span></div><h1 class="question-title">${escapeHtml(q.text)}</h1><div class="answers-grid">${q.options.map((option,i)=>`<button class="answer-btn ${i===q.correct?'correct':''}" onclick="notify('В демо правильный ответ уже подсвечен для ведущего')"><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${escapeHtml(option)}</span></button>`).join('')}</div></div>
      <div class="host-live"><div class="host-metric"><strong>12</strong><span>пример участников</span></div><div class="host-metric"><strong>8</strong><span>пример ответов</span></div><div class="host-metric"><strong>67%</strong><span>пример точности</span></div></div>
      <div class="game-action"><button class="btn btn-secondary" onclick="go('lobby')">← В комнату</button><button class="btn btn-primary" onclick="${isLast ? 'go(\'results\')' : 'nextHostQuestion()'}">${isLast ? 'Завершить и показать рейтинг' : 'Следующий вопрос →'}</button></div>
    </section>`;
}

function renderJoin() {
  return `<section class="auth-wrap"><div class="card auth-card"><div class="auth-logo">${iconLogo()}</div><h1>Войти в комнату</h1><p>Введите код, который показал организатор, и укажите имя для таблицы лидеров.</p><div class="field"><label>Код комнаты</label><input id="roomCode" inputmode="numeric" maxlength="4" placeholder="${state.quiz.code}" /></div><div class="field"><label>Ваше имя</label><input id="playerName" placeholder="${escapeHtml(state.playerName)}" /></div><button class="btn btn-primary" style="width:100%;margin-top:20px" onclick="joinRoom()">Присоединиться к викторине</button><div class="auth-footer">Организатор? <button class="text-btn" onclick="go('login')">Войти в свой аккаунт</button></div></div></section>`;
}

function renderPlayer() {
  const q = state.quiz.questions[state.currentQuestion];
  const selected = state.selectedAnswer;
  return `
    <section class="game-shell">
      <div class="game-top"><span class="eyebrow"><span class="dot"></span> Вы в комнате ${state.quiz.code}</span><div class="game-progress"><span style="width:${((state.currentQuestion+1)/state.quiz.questions.length)*100}%"></span></div><span class="timer">00:24</span></div>
      <div class="question-card"><div class="question-meta"><span>Вопрос ${state.currentQuestion+1} из ${state.quiz.questions.length}</span><span>${state.playerName}</span></div><h1 class="question-title">${escapeHtml(q.text)}</h1><div class="answers-grid">${q.options.map((option,i)=>{
        let cls = '';
        if (state.answerLocked && i === q.correct) cls = 'correct';
        if (state.answerLocked && i === selected && i !== q.correct) cls = 'wrong';
        if (!state.answerLocked && i === selected) cls = 'selected';
        return `<button class="answer-btn ${cls}" ${state.answerLocked?'disabled':''} onclick="selectAnswer(${i})"><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${escapeHtml(option)}</span></button>`;
      }).join('')}</div></div>
      <div class="game-action">${state.answerLocked ? `<button class="btn btn-primary" onclick="playerContinue()">${state.currentQuestion===state.quiz.questions.length-1?'Посмотреть результаты':'Следующий вопрос →'}</button>` : `<button class="btn btn-primary" ${selected===null?'disabled style="opacity:.55;cursor:not-allowed"':''} onclick="submitAnswer()">Подтвердить ответ</button>`}</div>
    </section>`;
}

function renderResults() {
  const playerScore = Math.max(state.score, 180);
  return `<section class="result-wrap"><div class="result-hero"><div class="eyebrow" style="color:#9ad5ff;justify-content:center"><span class="dot"></span> Викторина завершена</div><h1>Отличная игра!</h1><p>Результаты «${escapeHtml(state.quiz.title)}» готовы.</p><div class="score-pill">${state.playerName}, ваш результат: ${playerScore} баллов</div></div><section class="card leaderboard"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px"><h2 style="margin:0;font-size:22px;letter-spacing:-.04em">Таблица лидеров</h2><span class="small muted">12 участников</span></div><div class="leader-row"><span class="rank">1</span><span class="leader-name">Марина Сергеева</span><span class="leader-score">280</span></div><div class="leader-row"><span class="rank">2</span><span class="leader-name">Илья Макаров</span><span class="leader-score">240</span></div><div class="leader-row"><span class="rank">3</span><span class="leader-name">${escapeHtml(state.playerName)}</span><span class="leader-score">${playerScore}</span></div><div class="leader-row"><span class="rank">4</span><span class="leader-name">София Л.</span><span class="leader-score">170</span></div></section><div class="game-action"><button class="btn btn-secondary" onclick="go('dashboard')">В личный кабинет</button><button class="btn btn-primary" onclick="restartDemo()">Запустить ещё раз</button></div></section>`;
}

function renderProfile() {
  return `${pageHead('Профиль', 'История созданных и пройденных викторин в одном месте.')}
    <div class="dashboard-grid"><section class="card"><div style="display:flex;align-items:center;gap:16px"><span class="avatar" style="width:58px;height:58px;font-size:18px">${state.user.initials}</span><div><h2 style="margin:0;letter-spacing:-.04em">${state.user.name}</h2><p class="muted" style="margin:5px 0 0">Организатор викторин · с июня 2026</p></div></div><div class="divider"></div><h3>История активности</h3><div class="quiz-list"><div class="quiz-row"><div class="quiz-title"><span class="quiz-badge is-blue">⚡</span><div><strong>${state.quiz.title}</strong><span>Создана сегодня · ${state.quiz.questions.length} вопроса</span></div></div><span class="small muted">Черновик</span></div><div class="quiz-row"><div class="quiz-title"><span class="quiz-badge is-cyan">◎</span><div><strong>Города и страны</strong><span>Проведена 14 июня · 26 участников</span></div></div><span class="small muted">Завершена</span></div></div></section><aside class="side-stack"><section class="card"><h3 style="margin-top:0">Достижения</h3><div class="step"><span class="step-number">★</span><div><strong>Первая комната создана</strong><p>Вы уже подготовили свой первый интерактивный сценарий.</p></div></div><div class="step"><span class="step-number">↯</span><div><strong>Живая сессия</strong><p>Следующий шаг — подключить WebSocket для полной синхронизации участников.</p></div></div></section><section class="card"><h3 style="margin-top:0">О проекте</h3><p>QuizPulse — учебный MVP веб-приложения для проведения интерактивных опросов и викторин.</p></section></aside></div>`;
}

function render() {
  renderTopbar();
  const screens = {
    landing: renderLanding,
    login: renderLogin,
    register: renderRegister,
    dashboard: renderDashboard,
    create: renderCreate,
    lobby: renderLobby,
    host: renderHost,
    join: renderJoin,
    player: renderPlayer,
    results: renderResults,
    profile: renderProfile,
  };
  app.innerHTML = screens[state.screen]();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function go(screen) { state.screen = screen; render(); }
function notify(message) { toastEl.textContent = message; toastEl.classList.add('show'); setTimeout(() => toastEl.classList.remove('show'), 2600); }
function registerUser() { const name = document.getElementById('regName').value.trim() || 'Артём Комаров'; state.user.name = name; state.user.initials = name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase(); notify('Аккаунт создан — добро пожаловать в QuizPulse'); go('dashboard'); }
function saveCreatedQuiz() {
  const title = document.getElementById('quizTitle').value.trim();
  const description = document.getElementById('quizDescription').value.trim();
  const text = document.getElementById('questionText').value.trim();
  const opts = [0,1,2,3].map(i => document.getElementById(`opt${i}`).value.trim() || `Вариант ${i+1}`);
  state.quiz.title = title || 'Новая викторина';
  state.quiz.description = description || 'Интерактивная викторина для аудитории.';
  state.quiz.questions[0] = { text: text || 'Новый вопрос', options: opts, correct: 1 };
  state.quiz.code = String(Math.floor(1000 + Math.random()*9000));
  saveQuiz();
  notify('Викторина сохранена, комната создана');
  go('lobby');
}
function startHostGame() { state.currentQuestion = 0; state.hostStarted = true; go('host'); }
function nextHostQuestion() { state.currentQuestion += 1; go('host'); }
function joinRoom() { const code = document.getElementById('roomCode').value.trim(); const name = document.getElementById('playerName').value.trim(); if (code.length !== 4) { notify('Введите четырёхзначный код комнаты'); return; } if (!name) { notify('Укажите имя для рейтинга'); return; } state.playerName = name; localStorage.setItem('quizpulse_player', name); state.joined = true; state.currentQuestion = 0; state.score = 0; state.selectedAnswer = null; state.answerLocked = false; notify('Вы подключились к комнате'); go('player'); }
function selectAnswer(index) { if (state.answerLocked) return; state.selectedAnswer = index; render(); }
function submitAnswer() { if (state.selectedAnswer === null) return; state.answerLocked = true; const correct = state.quiz.questions[state.currentQuestion].correct; if (state.selectedAnswer === correct) state.score += 90; render(); }
function playerContinue() { if (state.currentQuestion === state.quiz.questions.length - 1) { go('results'); return; } state.currentQuestion += 1; state.selectedAnswer = null; state.answerLocked = false; go('player'); }
function restartDemo() { state.currentQuestion = 0; state.score = 0; state.selectedAnswer = null; state.answerLocked = false; go('landing'); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#039;', '"':'&quot;' })[c]); }

window.go = go;
window.notify = notify;
window.registerUser = registerUser;
window.saveCreatedQuiz = saveCreatedQuiz;
window.startHostGame = startHostGame;
window.nextHostQuestion = nextHostQuestion;
window.joinRoom = joinRoom;
window.selectAnswer = selectAnswer;
window.submitAnswer = submitAnswer;
window.playerContinue = playerContinue;
window.restartDemo = restartDemo;

render();
