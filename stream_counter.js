const http = require('http');

const PORT = 3000;

const server = http.createServer((req, res) => {
  // Обробка тільки POST на /count (згідно з image_8fb4d8.png)
  if (req.method === 'POST' && req.url === '/count') {
    let bytes = 0;
    let chunks = 0;

    // Слухаємо потік даних вхідного запиту
    req.on('data', (chunk) => {
      chunks++;
      bytes += chunk.length;
    });

    // Коли всі дані отримано
    req.on('end', () => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        bytes: bytes,
        chunks: chunks
      }));
    });

    // Обробка помилок запиту
    req.on('error', () => {
      res.writeHead(500);
      res.end();
    });
  } else {
    // Всі інші випадки
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});