'use strict';

const body = document.body;

function storageGet(key) {
  try { return window.localStorage.getItem(key); } catch (err) { return null; }
}

function storageSet(key, value) {
  try { window.localStorage.setItem(key, value); } catch (err) {}
}

const root = document.documentElement;
const themeToggles = document.querySelectorAll('[data-theme-toggle]');
const themeNames = { dark: 'темна', light: 'світла' };

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeToggles.forEach((toggle) => {
    toggle.setAttribute('aria-pressed', String(theme === 'light'));
    if (toggle.classList.contains('icon-btn')) {
      toggle.setAttribute('aria-label', theme === 'light' ? 'Увімкнути темну тему' : 'Увімкнути світлу тему');
    }
  });
  document.querySelectorAll('[data-theme-name]').forEach((label) => {
    label.textContent = themeNames[theme];
  });
}

applyTheme(storageGet('acid-theme') === 'light' ? 'light' : 'dark');

themeToggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    storageSet('acid-theme', next);
  });
});

const likeBtn = document.querySelector('.like');
const likeCount = document.querySelector('.like__count');

let likes = Number(storageGet('acid-likes')) || 0;
let liked = storageGet('acid-liked') === '1';

function renderLike() {
  likeCount.textContent = likes;
  likeBtn.classList.toggle('is-liked', liked);
  likeBtn.setAttribute('aria-pressed', String(liked));
}

renderLike();

likeBtn.addEventListener('click', () => {
  liked = !liked;
  likes += liked ? 1 : -1;
  storageSet('acid-likes', likes);
  storageSet('acid-liked', liked ? '1' : '0');
  renderLike();
});

const modal = document.querySelector('#share-modal');
const shareBtn = document.querySelector('.share-btn');
const shareClose = document.querySelector('#share-close');
const shareLink = document.querySelector('#share-link');
const shareCopy = document.querySelector('#share-copy');
const shareStatus = document.querySelector('#share-status');

function openModal() {
  shareLink.value = window.location.href;
  shareStatus.textContent = '';
  modal.classList.add('is-open');
  body.classList.add('no-scroll');
  shareLink.select();
}

function closeModal() {
  modal.classList.remove('is-open');
  body.classList.remove('no-scroll');
  shareBtn.focus();
}

shareBtn.addEventListener('click', openModal);
shareClose.addEventListener('click', closeModal);

modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

shareCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareLink.value);
    shareStatus.textContent = 'Посилання скопійовано!';
  } catch (err) {
    shareLink.select();
    shareStatus.textContent = 'Натисни Ctrl+C, щоб скопіювати.';
  }
});

const form = document.querySelector('#review-form');
const formStatus = document.querySelector('#form-status');
const charCount = document.querySelector('#char-count');
const reviewsList = document.querySelector('#reviews-list');
const reviewsCount = document.querySelector('#reviews-count');
const reviewsEmpty = document.querySelector('#reviews-empty');
const clearBtn = document.querySelector('#reviews-clear');
const fields = form.querySelectorAll('input, textarea');

const MIN_LENGTH = { name: 2, text: 10 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STATES = ['loading', 'content', 'empty', 'error'];

function validateInput(kind, value) {
  if (typeof value !== 'string') return 'Некоректний тип даних.';
  const clean = value.trim();
  if (kind === 'name') {
    return clean.length >= MIN_LENGTH.name || 'Ім’я має містити щонайменше 2 символи.';
  }
  if (kind === 'email') {
    return EMAIL_PATTERN.test(clean) || 'Введи коректний e-mail, наприклад name@example.com.';
  }
  if (kind === 'text') {
    return clean.length >= MIN_LENGTH.text || 'Відгук має містити щонайменше 10 символів.';
  }
  return 'Невідоме поле.';
}

function isValidState(state) {
  return STATES.includes(state);
}

function filterTracks(list, text) {
  if (!Array.isArray(list)) return [];
  const needle = String(text).trim().toLowerCase();
  return list.filter((track) => (track.title + ' ' + track.artist).toLowerCase().includes(needle));
}

function validateField(input) {
  const result = validateInput(input.name, input.value);
  const valid = result === true;
  const field = input.closest('.field');
  field.classList.toggle('field--error', !valid);
  field.classList.toggle('field--ok', valid);
  field.querySelector('.field__error').textContent = valid ? '' : result;
  return valid;
}

function updateCharCount() {
  const textarea = form.querySelector('textarea');
  charCount.textContent = textarea.value.length + '/' + textarea.maxLength;
}

fields.forEach((input) => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    formStatus.textContent = '';
    if (input.closest('.field').classList.contains('field--error')) validateField(input);
    if (input.name === 'text') updateCharCount();
  });
});

form.querySelector('textarea').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    form.requestSubmit();
  }
});

let reviews = [];
try {
  reviews = JSON.parse(storageGet('acid-reviews')) || [];
} catch (err) {
  reviews = [];
}

function createReviewNode(review) {
  const item = document.createElement('li');
  item.className = 'review';

  const head = document.createElement('div');
  head.className = 'review__head';

  const author = document.createElement('strong');
  author.className = 'review__author';
  author.textContent = review.name;

  const time = document.createElement('time');
  time.className = 'review__time';
  time.textContent = new Date(review.date).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' });

  const text = document.createElement('p');
  text.className = 'review__text';
  text.textContent = review.text;

  head.append(author, time);
  item.append(head, text);
  return item;
}

function renderReviews() {
  reviewsList.replaceChildren(...reviews.map(createReviewNode));
  reviewsCount.textContent = reviews.length;
  reviewsEmpty.classList.toggle('is-hidden', reviews.length > 0);
  clearBtn.classList.toggle('is-hidden', reviews.length === 0);
}

renderReviews();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const results = [...fields].map((input) => validateField(input));
  if (results.includes(false)) {
    formStatus.textContent = '';
    form.querySelector('.field--error input, .field--error textarea').focus();
    return;
  }

  const data = new FormData(form);
  reviews.unshift({
    name: data.get('name').trim(),
    text: data.get('text').trim(),
    date: new Date().toISOString()
  });
  storageSet('acid-reviews', JSON.stringify(reviews));
  renderReviews();

  form.reset();
  form.querySelectorAll('.field').forEach((field) => field.classList.remove('field--ok', 'field--error'));
  updateCharCount();
  formStatus.textContent = 'Дякую за відгук!';
});

clearBtn.addEventListener('click', () => {
  if (window.confirm('Видалити всі відгуки?')) {
    reviews = [];
    storageSet('acid-reviews', '[]');
    renderReviews();
  }
});

const audio = document.querySelector('.player__audio');
const player = document.querySelector('.player');
const listenBtn = document.querySelector('.btn--pulse');

function togglePlayback() {
  if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
}

audio.addEventListener('play', () => player.classList.add('is-playing'));
audio.addEventListener('pause', () => player.classList.remove('is-playing'));
audio.addEventListener('ended', () => player.classList.remove('is-playing'));

listenBtn.addEventListener('click', () => {
  audio.play().catch(() => {});
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal.classList.contains('is-open')) {
    closeModal();
    return;
  }

  const typing = event.target.closest('input, textarea, select, button, a, audio');
  if (event.code === 'Space' && !typing && !modal.classList.contains('is-open')) {
    event.preventDefault();
    togglePlayback();
  }
});

const toTop = document.querySelector('#to-top');

window.addEventListener('scroll', () => {
  toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight / 2);
});

toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const timerEl = document.querySelector('#session-timer');
let sessionSeconds = 0;

window.setInterval(() => {
  sessionSeconds += 1;
  const minutes = String(Math.floor(sessionSeconds / 60)).padStart(2, '0');
  const seconds = String(sessionSeconds % 60).padStart(2, '0');
  timerEl.textContent = minutes + ':' + seconds;
  timerEl.setAttribute('datetime', 'PT' + Number(minutes) + 'M' + Number(seconds) + 'S');
}, 1000);

const allTracks = [
  { id: 1, artist: 'Athens', title: 'Deadmarried' },
  { id: 2, artist: 'The Prodigy', title: 'Breathe' },
  { id: 3, artist: 'The Prodigy', title: 'Diesel Power' },
  { id: 4, artist: 'esdeekid', title: 'Phantom' },
  { id: 5, artist: 'esdeekid', title: '4 Raws' }
];

const stateBlocks = document.querySelectorAll('#library [data-state]');
const stateButtons = document.querySelectorAll('[data-set-state]');
const libList = document.querySelector('#lib-list');
const libCount = document.querySelector('#lib-count');
const libSearch = document.querySelector('#lib-search');
const libRefresh = document.querySelector('#lib-refresh');
const libFail = document.querySelector('#lib-fail');
const emptyTitle = document.querySelector('#empty-title');
const emptyText = document.querySelector('#empty-text');
const emptyAction = document.querySelector('#empty-action');
const errorRetry = document.querySelector('#error-retry');

let tracks = [...allTracks];
let query = '';
let currentState = 'content';
let loadTimer = null;
let libraryVisited = false;

function getVisibleTracks() {
  return filterTracks(tracks, query);
}

function renderState(stateName) {
  if (!isValidState(stateName)) return;
  currentState = stateName;
  stateBlocks.forEach((block) => {
    block.classList.toggle('is-hidden', block.dataset.state !== stateName);
  });
  stateButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.setState === stateName));
  });
}

function createTrackCard(track, index) {
  const card = document.createElement('li');
  card.className = 'card';

  const number = document.createElement('span');
  number.className = 'card__index';
  number.textContent = '№ ' + (index + 1);

  const title = document.createElement('h4');
  title.className = 'card__title';
  title.textContent = track.title;

  const meta = document.createElement('p');
  meta.className = 'card__meta';
  meta.textContent = track.artist;

  const actions = document.createElement('div');
  actions.className = 'card__actions';

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn btn--danger btn--sm';
  remove.dataset.remove = track.id;
  remove.textContent = 'Видалити';
  remove.setAttribute('aria-label', 'Видалити трек ' + track.title);

  actions.append(remove);
  card.append(number, title, meta, actions);
  return card;
}

function renderEmptyReason() {
  if (query.trim() !== '' && tracks.length > 0) {
    emptyTitle.textContent = 'Нічого не знайдено';
    emptyText.textContent = 'За запитом «' + query.trim() + '» треків немає. Спробуй іншу назву або скинь фільтр.';
    emptyAction.textContent = 'Скинути фільтр';
  } else {
    emptyTitle.textContent = 'Список порожній';
    emptyText.textContent = 'У медіатеці не залишилось жодного треку. Відновимо початковий список?';
    emptyAction.textContent = 'Відновити список';
  }
}

function renderData() {
  const visible = getVisibleTracks();
  libList.replaceChildren(...visible.map(createTrackCard));
  libCount.textContent = 'Показано ' + visible.length + ' із ' + allTracks.length;

  if (visible.length === 0) {
    renderEmptyReason();
    renderState('empty');
  } else {
    renderState('content');
  }
}

function cancelLoading() {
  window.clearTimeout(loadTimer);
  loadTimer = null;
}

function startLoading() {
  cancelLoading();
  renderState('loading');
  const delay = 1500 + Math.random() * 500;
  loadTimer = window.setTimeout(() => {
    loadTimer = null;
    if (libFail.checked) {
      libFail.checked = false;
      renderState('error');
      return;
    }
    tracks = [...allTracks];
    query = '';
    libSearch.value = '';
    renderData();
  }, delay);
}

function restoreList() {
  tracks = [...allTracks];
  query = '';
  libSearch.value = '';
  renderData();
}

stateButtons.forEach((button) => {
  button.addEventListener('click', () => {
    cancelLoading();
    const target = button.dataset.setState;
    if (target === 'content') {
      renderData();
    } else if (target === 'empty') {
      renderEmptyReason();
      renderState('empty');
    } else {
      renderState(target);
    }
  });
});

libSearch.addEventListener('input', () => {
  query = libSearch.value;
  if (currentState === 'content' || currentState === 'empty') {
    renderData();
  }
});

libList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  tracks = tracks.filter((track) => track.id !== Number(button.dataset.remove));
  renderData();
});

libRefresh.addEventListener('click', startLoading);
errorRetry.addEventListener('click', startLoading);
emptyAction.addEventListener('click', restoreList);

renderData();

const routes = {
  catalog: 'Каталог',
  library: 'Медіатека',
  uikit: 'UI-Kit',
  details: 'Специфікація',
  feedback: 'Відгуки'
};
const defaultRoute = 'catalog';

function isValidRoute(id) {
  return Object.hasOwn(routes, id);
}

const views = document.querySelectorAll('.view');
const navLinks = document.querySelectorAll('.nav a');

function getRoute() {
  const id = window.location.hash.slice(1);
  return isValidRoute(id) ? id : defaultRoute;
}

function renderRoute(moveFocus) {
  const rawHash = window.location.hash.slice(1);
  if (rawHash && !isValidRoute(rawHash)) {
    window.history.replaceState(null, '', '#' + defaultRoute);
  }
  const route = getRoute();

  views.forEach((view) => {
    view.classList.toggle('is-hidden', view.id !== route);
  });

  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === '#' + route;
    link.classList.toggle('is-active', active);
    if (active) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  document.title = routes[route] + ' — Acid Mix';

  if (route === 'library' && !libraryVisited) {
    libraryVisited = true;
    startLoading();
  }
  window.scrollTo(0, 0);

  if (moveFocus) {
    const heading = document.querySelector('#' + route + ' h1, #' + route + ' h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }
}

window.addEventListener('hashchange', () => renderRoute(true));

renderRoute(false);
