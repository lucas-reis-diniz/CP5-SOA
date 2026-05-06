import 'reflect-metadata';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerDefinition from './config/swagger';
import guestRoutes from './routes/guest.routes';
import roomRoutes from './routes/room.routes';
import reservationRoutes from './routes/reservation.routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

// Middlewares globais
app.use(express.json());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDefinition));

// Rotas da API
app.use('/api/guests', guestRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/reservations', reservationRoutes);

// Rota raiz
app.get('/', (_req, res) => {
  res.json({
    message: 'SisHotel API — Sistema de Reserva de Hotel',
    version: '1.0.0',
    docs: '/api-docs',
  });
});

// Tratamento de erros centralizado
app.use(errorHandler);

export default app;
