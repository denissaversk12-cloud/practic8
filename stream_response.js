const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  // Розбираємо URL, щоб отримати query-параметри
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const fileName = requestUrl.searchParams.get('fileName');

  // Перевірка шляху та наявності параметра fileName
  if (requestUrl.pathname === '/file' && fileName) {
    const filePath = path.join(process.cwd(), fileName);

    // Перевіряємо, чи існує файл (вимога: return 400 if not exists)
    if (fs.existsSync(filePath) && fs.lstatSync(filePath).isFile()) {
      
      // Встановлюємо заголовок (вимога: text/plain; charset=utf-8)
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });

      // Створюємо стрім читання (вимога: fs.createReadStream)
      const fileStream = fs.createReadStream(filePath);

      // Стрімимо контент у відповідь (вимога: pipe into response)
      fileStream.pipe(res);

      // Обробка помилок стріму (на випадок проблем під час читання)
      fileStream.on('error', () => {
        res.statusCode = 500;
        res.end();
      });

    } else {
      res.writeHead(400);
      res.end();
    }
  } else {
    res.writeHead(400);
    res.end();
  }
});

server.listen(PORT);