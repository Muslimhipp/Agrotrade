const catalog = document.getElementById('catalog');
const statusBox = document.getElementById('status');

function show(message, isError) {
  statusBox.textContent = message;
  statusBox.className = isError ? 'error' : '';
  statusBox.scrollIntoView({ block: 'nearest' });
}

async function load() {
  const res = await fetch('/api/products');
  const products = await res.json();
  catalog.innerHTML = products.map((p) => `
    <article>
      <div>
        <h2>${p.name}</h2>
        <p>${p.farmer}</p>
        <p><b>${p.price.toLocaleString('ru-RU')} ₽ за ${p.unit}</b></p>
        <p>Доступно: ${p.available} ${p.unit}</p>
        <p>Урожай: ${new Date(p.harvest).toLocaleDateString('ru-RU')}</p>
      </div>
      <form data-id="${p.id}">
        <input name="quantity" type="number" min="1" max="${p.available}" placeholder="Количество, ${p.unit}" required>
        <input name="name" placeholder="Ваше имя" required>
        <input name="phone" type="tel" placeholder="Телефон" required>
        <button ${p.available ? '' : 'disabled'}>${p.available ? 'Забронировать' : 'Всё забронировано'}</button>
      </form>
    </article>`).join('');
}

catalog.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const body = { productId: form.dataset.id, ...Object.fromEntries(new FormData(form)) };
  try {
    const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) return show(data.error, true);
    await load();
    show(`Забронировано. Заявка №${data.id} на ${data.total.toLocaleString('ru-RU')} ₽`);
  } catch {
    show('Нет связи с сервером. Проверьте, что он запущен.', true);
  }
});

load().catch(() => { catalog.textContent = 'Не удалось загрузить каталог. Обновите страницу.'; });
