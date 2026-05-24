const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  // Перевіряємо шлях та метод (вимога: POST /upload)
  if (req.method === 'POST' && req.url === '/upload') {
    const filePath = path.join(__dirname, 'upload.txt');
    
    // Створюємо потік для запису у файл (вимога: fs.createWriteStream)
    const fileStream = fs.createWriteStream(filePath);

    // Перенаправляємо тіло запиту прямо у файл (вимога: pipe)
    req.pipe(fileStream);

    // Коли запис завершено
    fileStream.on('finish', () => {
      res.writeHead(200);
      res.end();
    });

    // Обробка помилок (наприклад, якщо немає прав на запис)
    fileStream.on('error', (err) => {
      res.writeHead(500);
      res.end();
    });

  } else {
    // Всі невідомі маршрути (вимога: return 404)
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT);