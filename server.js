const Koa = require('koa');
const Router = require('koa-router');
const serve = require('koa-static');
const { koaBody } = require('koa-body');
const cors = require('@koa/cors');

const app = new Koa();
const router = new Router();

// Хранилище сообщений в памяти
let messages = [
  {
    id: '1',
    text: 'Привет! Это тестовое сообщение.',
    type: 'text',
    timestamp: Date.now() - 3600000 // час назад
  },
  {
    id: '2',
    text: 'Тест отображения ссылок. Вот ссылка на Яндекс: https://ya.ru',
    type: 'text',
    timestamp: Date.now() - 1800000 // 30 минут назад
  },
];

// Middleware
app.use(cors());
app.use(koaBody({
  multipart: true,  // поддержка multipart/form-data (для файлов)
  urlencoded: true,
  json: true,
  text: true
}));
app.use(serve('../ahj-diploma-front/dist')); // раздаём собранный frontend

// Маршруты
router.get('/api/health', (ctx) => {
  ctx.body = { status: 'OK' };
});

// Получить все сообщения (пока все, позже добавим пагинацию)
router.get('/api/messages', (ctx) => {
  ctx.body = messages;
});

// Добавить новое сообщение
router.post('/api/messages', (ctx) => {
  const { text } = ctx.request.body;
  if (!text || typeof text !== 'string') {
    ctx.status = 400;
    ctx.body = { error: 'Text is required' };
    return;
  }
  const newMessage = {
    id: Date.now().toString(),
    text: text.trim(),
    type: 'text',
    timestamp: Date.now()
  };
  messages.push(newMessage);
  ctx.status = 201;
  ctx.body = newMessage;
});


// Применяем маршруты
app.use(router.routes()).use(router.allowedMethods());

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});