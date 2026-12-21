const gamesList = document.getElementById('games-list');
const stats = document.getElementById('stats');
const message = document.getElementById('message');

const searchInput = document.getElementById('search-input');
const platformFilter = document.getElementById('platform-filter');
const sortSelect = document.getElementById('sort-select');
const orderSelect = document.getElementById('order-select');

const prevButton = document.getElementById('prev-button');
const nextButton = document.getElementById('next-button');
const pageInfo = document.getElementById('page-info');

const addButton = document.getElementById('add-button');
const formDialog = document.getElementById('form-dialog');
const form = document.getElementById('game-form');
const formTitle = document.getElementById('form-title');
const formSubmit = document.getElementById('form-submit');
const formCancel = document.getElementById('form-cancel');
const formError = document.getElementById('form-error');

const detailsDialog = document.getElementById('details-dialog');
const detailsContent = document.getElementById('details-content');
const completeButton = document.getElementById('complete-button');
const editButton = document.getElementById('edit-button');
const deleteButton = document.getElementById('delete-button');
const closeButton = document.getElementById('close-button');

const coverColors = ['#3b2a63', '#2a3363', '#532a63', '#452a55'];
const PAGE_SIZE = 10;

let currentPage = 1;
let selectedGame = null;
let editingId = null;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function getErrorText(data) {
  if (data.details) {
    return data.details.map((item) => item.message).join('. ');
  }
  return data.message;
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = 'message ' + type;

  setTimeout(() => {
    if (message.textContent === text) {
      message.textContent = '';
      message.className = 'message';
    }
  }, 4000);
}

async function sendRequest(url, method, body) {
  const options = {
    method: method,
    headers: { 'Content-Type': 'application/json' }
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (response.status === 204) {
    return { ok: true, data: null };
  }

  const data = await response.json();
  return { ok: response.ok, data: data };
}

function refresh() {
  loadGames();
  loadStats();
}

async function loadStats() {
  try {
    const result = await sendRequest('/api/games/stats', 'GET');
    const data = result.data;

    stats.textContent = '';
    stats.append(
      createStat('Games', data.totalGames),
      createStat('Completed', `${data.completedGames} (${data.completionRate}%)`),
      createStat('Hours played', data.totalHours),
      createStat('Avg. achievements', data.averageAchievements + '%'),
      createStat('Most played', data.mostPlayed || '—')
    );
  } catch (error) {
    stats.textContent = 'Could not load statistics';
  }
}

function createStat(label, value) {
  const box = createElement('div', 'stat');
  box.append(
    createElement('span', 'stat-value', value),
    createElement('span', 'stat-label', label)
  );
  return box;
}

function buildUrl() {
  const params = new URLSearchParams();
  params.set('page', currentPage);
  params.set('limit', PAGE_SIZE);

  if (searchInput.value.trim() !== '') {
    params.set('search', searchInput.value.trim());
  }
  if (platformFilter.value !== '') {
    params.set('platform', platformFilter.value);
  }
  if (sortSelect.value !== '') {
    params.set('sort', sortSelect.value);
    params.set('order', orderSelect.value);
  }

  return '/api/games?' + params.toString();
}

async function loadGames() {
  gamesList.textContent = '';
  gamesList.append(createElement('p', 'state', 'Loading games...'));

  try {
    const result = await sendRequest(buildUrl(), 'GET');

    if (!result.ok) {
      throw new Error(getErrorText(result.data));
    }

    if (result.data.data.length === 0 && currentPage > 1) {
      currentPage = currentPage - 1;
      loadGames();
      return;
    }

    showGames(result.data.data);
    updatePagination(result.data.pagination);
  } catch (error) {
    gamesList.textContent = '';
    gamesList.append(createElement('p', 'state error', 'Could not load games: ' + error.message));
  }
}

function showGames(games) {
  gamesList.textContent = '';

  if (games.length === 0) {
    gamesList.append(createElement('p', 'state', 'No games found. Try another search or filter.'));
    return;
  }

  games.forEach((game, index) => {
    gamesList.append(createCard(game, index));
  });
}

function updatePagination(pagination) {
  let totalPages = pagination.totalPages;
  if (totalPages === 0) {
    totalPages = 1;
  }

  pageInfo.textContent = `Page ${pagination.page} of ${totalPages} · ${pagination.totalItems} games`;
  prevButton.disabled = pagination.page <= 1;
  nextButton.disabled = pagination.page >= totalPages;
}

function createCover(game, color) {
  const cover = createElement('div', 'cover');
  cover.style.background = color;
  cover.append(createElement('span', 'cover-title', game.title));

  if (game.coverUrl) {
    const image = createElement('img', 'cover-image');
    image.src = game.coverUrl;
    image.alt = game.title;
    image.addEventListener('error', () => image.remove());
    cover.append(image);
  }

  return cover;
}

function createInfoLine(label, value) {
  const line = createElement('p');
  line.append(createElement('span', 'label', label + ': '), String(value));
  return line;
}

function createProgress(percent) {
  const progress = createElement('div', 'progress');
  const bar = createElement('div', 'progress-bar');
  bar.style.width = percent + '%';
  progress.append(bar);
  return progress;
}

function createBadge(completed) {
  if (completed) {
    return createElement('span', 'badge completed', 'Completed');
  }
  return createElement('span', 'badge in-progress', 'In progress');
}

function createGameInfo(game) {
  const info = [
    createInfoLine('Platform', game.platform),
    createInfoLine('Year', game.releaseYear),
    createInfoLine('Genre', game.genre),
    createInfoLine('Played', game.hoursPlayed + ' h')
  ];

  if (game.achievementsPercent !== null) {
    info.push(createInfoLine('Achievements', game.achievementsPercent + '%'));
    info.push(createProgress(game.achievementsPercent));
  }

  info.push(createBadge(game.completed));
  return info;
}

function createCard(game, index) {
  const card = createElement('div', 'card');
  const color = coverColors[index % coverColors.length];

  const info = createElement('div', 'info');
  info.append(createElement('p', 'info-title', game.title), ...createGameInfo(game));

  card.append(createCover(game, color), info);
  card.addEventListener('click', () => openDetails(game, color));
  return card;
}

function openDetails(game, color) {
  selectedGame = game;
  detailsContent.textContent = '';

  const text = createElement('div', 'details-text');
  text.append(createElement('h2', '', game.title), ...createGameInfo(game));

  detailsContent.append(createCover(game, color), text);
  completeButton.hidden = game.completed;
  detailsDialog.showModal();
}

function openForm(game) {
  form.reset();
  formError.textContent = '';

  if (game) {
    editingId = game.id;
    formTitle.textContent = 'Edit game';
    formSubmit.textContent = 'Save changes';

    document.getElementById('title').value = game.title;
    document.getElementById('platform').value = game.platform;
    document.getElementById('releaseYear').value = game.releaseYear;
    document.getElementById('genre').value = game.genre;
    document.getElementById('hoursPlayed').value = game.hoursPlayed;
    document.getElementById('coverUrl').value = game.coverUrl;
    document.getElementById('completed').checked = game.completed;

    if (game.achievementsPercent !== null) {
      document.getElementById('achievementsPercent').value = game.achievementsPercent;
    }
  } else {
    editingId = null;
    formTitle.textContent = 'Add a game';
    formSubmit.textContent = 'Add game';
  }

  formDialog.showModal();
}

function readForm() {
  let achievementsPercent = null;
  const achievementsValue = document.getElementById('achievementsPercent').value;
  if (achievementsValue !== '') {
    achievementsPercent = Number(achievementsValue);
  }

  return {
    title: document.getElementById('title').value,
    platform: document.getElementById('platform').value,
    releaseYear: Number(document.getElementById('releaseYear').value),
    genre: document.getElementById('genre').value,
    hoursPlayed: Number(document.getElementById('hoursPlayed').value),
    completed: document.getElementById('completed').checked,
    achievementsPercent: achievementsPercent,
    coverUrl: document.getElementById('coverUrl').value
  };
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';

  let url = '/api/games';
  let method = 'POST';
  if (editingId !== null) {
    url = '/api/games/' + editingId;
    method = 'PUT';
  }

  formSubmit.disabled = true;
  formSubmit.textContent = 'Saving...';

  try {
    const result = await sendRequest(url, method, readForm());

    if (!result.ok) {
      formError.textContent = getErrorText(result.data);
      return;
    }

    formDialog.close();
    if (editingId !== null) {
      showMessage(`"${result.data.title}" was updated`, 'success');
    } else {
      showMessage(`"${result.data.title}" was added`, 'success');
    }
    refresh();
  } catch (error) {
    formError.textContent = 'Could not reach the server. Try again.';
  } finally {
    formSubmit.disabled = false;
    if (editingId !== null) {
      formSubmit.textContent = 'Save changes';
    } else {
      formSubmit.textContent = 'Add game';
    }
  }
});

completeButton.addEventListener('click', async () => {
  try {
    const result = await sendRequest('/api/games/' + selectedGame.id, 'PATCH', { completed: true });

    if (!result.ok) {
      showMessage(getErrorText(result.data), 'error');
      return;
    }

    detailsDialog.close();
    showMessage(`"${result.data.title}" is marked as completed`, 'success');
    refresh();
  } catch (error) {
    showMessage('Could not reach the server. Try again.', 'error');
  }
});

deleteButton.addEventListener('click', async () => {
  const confirmed = confirm(`Delete "${selectedGame.title}" from your collection?`);
  if (!confirmed) {
    return;
  }

  try {
    const result = await sendRequest('/api/games/' + selectedGame.id, 'DELETE');

    if (!result.ok) {
      showMessage(getErrorText(result.data), 'error');
      return;
    }

    detailsDialog.close();
    showMessage(`"${selectedGame.title}" was deleted`, 'success');
    refresh();
  } catch (error) {
    showMessage('Could not reach the server. Try again.', 'error');
  }
});

editButton.addEventListener('click', () => {
  detailsDialog.close();
  openForm(selectedGame);
});

addButton.addEventListener('click', () => openForm(null));
formCancel.addEventListener('click', () => formDialog.close());
closeButton.addEventListener('click', () => detailsDialog.close());

function applyFilters() {
  currentPage = 1;
  loadGames();
}

searchInput.addEventListener('input', applyFilters);
platformFilter.addEventListener('change', applyFilters);
sortSelect.addEventListener('change', applyFilters);
orderSelect.addEventListener('change', applyFilters);

prevButton.addEventListener('click', () => {
  currentPage = currentPage - 1;
  loadGames();
});

nextButton.addEventListener('click', () => {
  currentPage = currentPage + 1;
  loadGames();
});

refresh();