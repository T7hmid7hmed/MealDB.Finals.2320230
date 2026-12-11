const API_BASE = 'https://www.themealdb.com/api/json/v1/1/search.php';
const form = document.getElementById('searchForm');
const input = document.getElementById('searchInput');
const btn = document.getElementById('searchBtn');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

function setStatus(msg, type = '') {
  statusEl.textContent = msg;
  statusEl.className = 'status' + (type ? ' ' + type : '');
}

function truncate(text, max = 140) {
  if (!text) return '';
  const clean = text.replace(/\r\n/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max) + '…' : clean;
}

function createCard(meal) {
  const card = document.createElement('article');
  card.className = 'card';

  const img = document.createElement('img');
  img.src = meal.strMealThumb || '';
  img.alt = meal.strMeal || 'Meal';
  img.loading = 'lazy';
  img.onerror = () => {
    img.src = 'data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect fill="#1a2332" width="100%" height="100%"/><text x="50%" y="50%" fill="#8b9cb3" text-anchor="middle" dy=".3em">No image</text></svg>'
    );
  };

  const body = document.createElement('div');
  body.className = 'card-body';

  const title = document.createElement('h2');
  title.textContent = meal.strMeal || 'Untitled';

  const meta = document.createElement('div');
  meta.className = 'meta';

  if (meal.strCategory) {
    const cat = document.createElement('span');
    cat.className = 'badge';
    cat.textContent = meal.strCategory;
    meta.appendChild(cat);
  }
  if (meal.strArea) {
    const area = document.createElement('span');
    area.className = 'badge area';
    area.textContent = meal.strArea;
    meta.appendChild(area);
  }

  const desc = document.createElement('p');
  desc.textContent = truncate(meal.strInstructions);

  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(desc);

  card.appendChild(img);
  card.appendChild(body);
  return card;
}

async function searchMeals(query) {
  setStatus('Searching…');
  btn.disabled = true;
  resultsEl.innerHTML = '';

  try {
    const url = `${API_BASE}?s=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const meals = data.meals;

    if (!meals || meals.length === 0) {
      setStatus('No meals found. Try a different search term.', 'error');
      resultsEl.innerHTML = `
        <div class="empty-state">
          <p>No results for “${query}”.</p>
        </div>`;
      return;
    }

    // Show only the first 5 results
    const firstFive = meals.slice(0, 5);
    setStatus(`Showing ${firstFive.length} of ${meals.length} result${meals.length !== 1 ? 's' : ''}`, 'success');

    firstFive.forEach(meal => {
      resultsEl.appendChild(createCard(meal));
    });
  } catch (err) {
    console.error(err);
    setStatus('Something went wrong. Please try again.', 'error');
    resultsEl.innerHTML = `
      <div class="empty-state">
        <p>Failed to load meals. Check your connection and try again.</p>
      </div>`;
  } finally {
    btn.disabled = false;
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (query) searchMeals(query);
});
