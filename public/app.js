const gamesList = document.getElementById('games-list');
const counter = document.getElementById('counter');
const platformFilter = document.getElementById('platform-filter');
const form = document.getElementById('game-form');
const formError = document.getElementById('form-error');

const coverColors = ['#3b2a63', '#2a3363', '#532a63', '#452a55'];

async function loadGames() {
  let url = '/api/games';
  if (platformFilter.value !== '') {
    url = '/api/games?platform=' + encodeURIComponent(platformFilter.value);
  }

  const response = await fetch(url);
  const games = await response.json();
  showGames(games);
}

function showGames(games) {
  const completedCount = games.filter((game) => game.completed).length;
  counter.textContent = `${games.length} games · ${completedCount} completed`;

  if (games.length === 0) {
    gamesList.innerHTML = '<p class="empty">No games found for this platform.</p>';
    return;
  }

  let html = '';
  games.forEach((game, index) => {
    html += createCard(game, index);
  });
  gamesList.innerHTML = html;
}

function createCard(game, index) {
  const color = coverColors[index % coverColors.length];

  let coverImage = '';
  if (game.coverUrl) {
    coverImage = `<img class="cover-image" src="${game.coverUrl}" alt="${game.title}" onerror="this.remove()">`;
  }

  let achievements = '';
  if (game.achievementsPercent !== null) {
    achievements = `
      <p><span class="label">Achievements:</span> ${game.achievementsPercent}%</p>
      <div class="progress">
        <div class="progress-bar" style="width: ${game.achievementsPercent}%"></div>
      </div>
    `;
  }

  let badge = '<span class="badge in-progress">In progress</span>';
  if (game.completed) {
    badge = '<span class="badge completed">Completed</span>';
  }

  return `
    <div class="card" tabindex="0">
      <div class="cover" style="background: ${color}">
        <span class="cover-title">${game.title}</span>
        ${coverImage}
      </div>
      <div class="info">
        <p class="info-title">${game.title}</p>
        <p><span class="label">Platform:</span> ${game.platform}</p>
        <p><span class="label">Year:</span> ${game.releaseYear}</p>
        <p><span class="label">Genre:</span> ${game.genre}</p>
        <p><span class="label">Played:</span> ${game.hoursPlayed} h</p>
        ${achievements}
        ${badge}
      </div>
    </div>
  `;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';

  let achievementsPercent = null;
  if (document.getElementById('achievementsPercent').value !== '') {
    achievementsPercent = Number(document.getElementById('achievementsPercent').value);
  }

  const newGame = {
    title: document.getElementById('title').value,
    platform: document.getElementById('platform').value,
    releaseYear: Number(document.getElementById('releaseYear').value),
    genre: document.getElementById('genre').value,
    hoursPlayed: Number(document.getElementById('hoursPlayed').value),
    completed: document.getElementById('completed').checked,
    achievementsPercent: achievementsPercent,
    coverUrl: document.getElementById('coverUrl').value
  };

  const response = await fetch('/api/games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newGame)
  });

  const data = await response.json();

  if (!response.ok) {
    formError.textContent = data.error;
    return;
  }

  form.reset();
  loadGames();
});

platformFilter.addEventListener('change', loadGames);

loadGames();