const http = require('http');
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream');

const PORT = 3000;

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const fileName = requestUrl.searchParams.get('fileName');

  if (requestUrl.pathname === '/upper' && fileName) {
    const filePath = path.join(process.cwd(), fileName);

    // Перевірка наявності файлу (Requirement: return 400)
    if (!fs.existsSync(filePath) || !fs.lstatSync(filePath).isFile()) {
      res.writeHead(400);
      return res.end();
    }

    // Створюємо стрім трансформації
    const upperCaseTransformer = new Transform({
      transform(chunk, encoding, callback) {
        // Перетворюємо шматок даних у верхній регістр
        const upperChunk = chunk.toString().toUpperCase();
        // Передаємо модифіковані дані далі по ланцюжку
        callback(null, upperChunk);
      }
    });

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });

    // Створюємо потік читання
    const fileStream = fs.createReadStream(filePath);

    // З'єднуємо все в один ланцюжок: Файл -> Трансформація -> Відповідь
    fileStream
      .pipe(upperCaseTransformer)
      .pipe(res);

    // Обробка помилок
    fileStream.on('error', () => {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    });
  } else {
    res.writeHead(400);
    res.end();
  }
});

server.listen(PORT);