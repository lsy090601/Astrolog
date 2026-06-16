require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',      require('./routes/auth'));
app.use('/api/horoscope', require('./routes/horoscope'));
app.use('/api/diary',     require('./routes/diary'));
app.use('/api/chart',     require('./routes/chart'));
app.use('/api/insight',   require('./routes/insight'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
});
