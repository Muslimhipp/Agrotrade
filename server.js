const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const productsFile = path.join(__dirname, 'data', 'products.json');
const ordersFile = path.join(__dirname, 'data', 'orders.json');

const read = (file) => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const write = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/products', (req, res) => res.json(read(productsFile)));

app.post('/api/orders', (req, res) => {
  const { productId, quantity, name, phone } = req.body || {};
  const products = read(productsFile);
  const product = products.find((p) => p.id === Number(productId));
  const qty = Number(quantity);

  if (!product) return res.status(404).json({ error: 'Товар не найден' });
  if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ error: 'Укажите целое количество больше нуля' });
  if (qty > product.available) return res.status(400).json({ error: `Доступно только ${product.available} ${product.unit}` });
  if (!String(name || '').trim() || !String(phone || '').trim()) return res.status(400).json({ error: 'Укажите имя и телефон' });

  product.available -= qty;
  const orders = read(ordersFile);
  const order = {
    id: orders.length + 1,
    productId: product.id,
    quantity: qty,
    total: qty * product.price,
    name: String(name).trim(),
    phone: String(phone).trim(),
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  write(ordersFile, orders);
  write(productsFile, products);
  res.status(201).json(order);
});

app.listen(PORT, () => console.log(`AgroTrade: http://localhost:${PORT}`));
