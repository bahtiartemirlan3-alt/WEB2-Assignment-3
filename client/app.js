const API_BASE = 'http://localhost:3000/api';

async function loadRates() {
  const el = document.getElementById('rates');
  try {
    const res = await fetch(`${API_BASE}/rates/usd`);
    if (!res.ok) throw new Error('Rates unavailable');
    const json = await res.json();
    el.textContent = `1 USD = ${json.rates.KZT} KZT | ${json.rates.EUR} EUR`;
  } catch (err) {
    el.textContent = 'Could not load exchange rates.';
  }
}

async function loadCars() {
  const tbody = document.getElementById('cars-body');
  const res = await fetch(`${API_BASE}/cars?page=1&limit=50`);
  const json = await res.json();
  tbody.innerHTML = '';
  for (const car of json.data || []) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${car.id}</td>
      <td>${car.vin}</td>
      <td>${car.brand}</td>
      <td>${car.model}</td>
      <td>${car.daily_rate}</td>
      <td>${car.status}</td>
      <td><button data-id="${car.id}">Delete</button></td>
    `;
    tr.querySelector('button').addEventListener('click', async () => {
      await fetch(`${API_BASE}/cars/${car.id}`, { method: 'DELETE' });
      loadCars();
    });
    tbody.appendChild(tr);
  }
}

document.getElementById('car-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('form-error');
  errEl.textContent = '';
  const data = Object.fromEntries(new FormData(e.target).entries());
  data.daily_rate = Number(data.daily_rate);
  const res = await fetch(`${API_BASE}/cars`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    errEl.textContent = err?.error?.message || 'Failed to add car';
    return;
  }
  e.target.reset();
  loadCars();
});

loadRates();
loadCars();
