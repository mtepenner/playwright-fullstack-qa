const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const items = [
  { id: 1, name: 'Apples' },
  { id: 2, name: 'Bananas' },
  { id: 3, name: 'Carrots' }
];

app.get('/api/items', (_request, response) => {
  response.json(items);
});

app.post('/api/items', (request, response) => {
  const name = request.body?.name?.trim();

  if (!name) {
    response.status(400).json({ error: 'Name is required.' });
    return;
  }

  const newItem = {
    id: items.length + 1,
    name
  };

  items.push(newItem);
  response.status(201).json(newItem);
});

app.use((_request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server listening on http://127.0.0.1:${port}`);
});