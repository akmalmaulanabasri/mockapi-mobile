const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger');
const requestId = require('./middleware/requestId');
const auth = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const studentRoutes = require('./routes/students');
const infoRoutes = require('./routes/infos');
const billRoutes = require('./routes/bills');
const paymentRoutes = require('./routes/payments');
const paymentMethodRoutes = require('./routes/paymentMethods');
const scheduleRoutes = require('./routes/schedule');
const permissionRoutes = require('./routes/permissions');
const btqRoutes = require('./routes/btq');
const prayerRoutes = require('./routes/prayer');
const behaviorRoutes = require('./routes/behavior');
const communityRoutes = require('./routes/communities');
const reportRoutes = require('./routes/reports');
const calendarRoutes = require('./routes/calendar');

const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(requestId);

app.use('/v1/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/v1/api-json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerDocument);
});

// Routes
app.use('/v1/auth', authRoutes);

// Protected routes
app.use('/v1/profile', auth, profileRoutes);
app.use('/v1/students', auth, studentRoutes);
app.use('/v1/infos', auth, infoRoutes);
app.use('/v1/bills', auth, billRoutes);
app.use('/v1/payments', auth, paymentRoutes);
app.use('/v1/payment-methods', auth, paymentMethodRoutes);
app.use('/v1/schedule', auth, scheduleRoutes);
app.use('/v1/permissions', auth, permissionRoutes);
app.use('/v1/btq', auth, btqRoutes);
app.use('/v1/prayer', auth, prayerRoutes);
app.use('/v1/behavior', auth, behaviorRoutes);
app.use('/v1/communities', auth, communityRoutes);
app.use('/v1/reports', auth, reportRoutes);
app.use('/v1/calendar', auth, calendarRoutes);

app.get('/v1/health', (req, res) => {
  res.json({ data: { status: 'ok' } });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found'
    },
    meta: {
      requestId: res.locals.requestId
    }
  });
});

module.exports = app;
