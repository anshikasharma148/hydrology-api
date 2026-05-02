require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');
const v1Routes = require('./src/routes/v1');
const swaggerSpec = require('./src/swagger');
const sanitizeInput = require('./src/middleware/sanitizeInput');
const verifyApiKey = require('./src/middleware/verifyApiKey');
const rateLimitByKeyIp = require('./src/middleware/rateLimitByKeyIp');
const requestLogger = require('./src/middleware/requestLogger');
const timestampNormalizer = require('./src/middleware/timestampNormalizer');
const responseEnvelope = require('./src/middleware/responseEnvelope');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://hydrologyapi.cird.co.in',
  ...(process.env.FRONTEND_ORIGIN
    ? process.env.FRONTEND_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : []),
].filter(Boolean);

function isLocalDevOrigin(origin) {
  return /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
}

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin(origin)) cb(null, true);
    else cb(null, false);
  },
  credentials: true,
}));
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(sanitizeInput);

app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/stations', require('./routes/stations'));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/v1', responseEnvelope, verifyApiKey, rateLimitByKeyIp, requestLogger, timestampNormalizer, v1Routes);

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
