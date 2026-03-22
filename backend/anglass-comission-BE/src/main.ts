import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const normalizeOrigin = (origin: string) => origin.replace(/\/+$/, '');
  const frontendOrigin = normalizeOrigin(
    process.env.FRONTEND_ORIGIN ?? 'http://192.168.1.108:3000',
  );
  const allowedOrigins = new Set(
    [
      frontendOrigin,
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:8000',
      'http://127.0.0.1:8000',
    ].map(normalizeOrigin),
  );
  const localNetworkOriginPattern =
    /^http:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+):(3000|8000)$/;

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      const normalizedOrigin = normalizeOrigin(origin);

      if (
        allowedOrigins.has(normalizedOrigin) ||
        localNetworkOriginPattern.test(normalizedOrigin)
      ) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  });
  await app.listen(process.env.PORT ?? 8000, '0.0.0.0');
}
bootstrap();
