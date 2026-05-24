const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const fileName = requestUrl.searchParams.get('fileName');

  // 1. Перевірка наявності параметра (Requirement: return 400)
  if (requestUrl.pathname === '/missing-file') {
    if (!fileName) {
      res.writeHead(400);
      return res.end('fileName parameter is missing');
    }

    const filePath = path.join(process.cwd(), fileName);
    const fileStream = fs.createReadStream(filePath);

    // 2. Обробка помилок стріму (Requirement: Handle errors gracefully)
    fileStream.on('error', (err) => {
      // Якщо помилка сталася, ми маємо перевірити, чи не почали ми вже відправляти заголовки
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error: File could not be streamed'); // Safe error message
      }
      // Сервер залишається живим, бо ми перехопили помилку
    });

    // 3. Стрімінг (якщо файл є, він почне передаватися)
    fileStream.pipe(res);

  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});