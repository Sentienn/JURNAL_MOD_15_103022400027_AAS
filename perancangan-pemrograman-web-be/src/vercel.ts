import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { type Request, type Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

const server = express();
let initPromise: Promise<void> | null = null;

async function bootstrap() {
  if (!initPromise) {
    initPromise = (async () => {
      const app = await NestFactory.create(
        AppModule,
        new ExpressAdapter(server),
      );

      app.use(helmet());

      const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) =>
        o.trim(),
      );
      app.enableCors({ origin: corsOrigin ?? 'http://localhost:5173' });

      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
        }),
      );
      app.useGlobalFilters(new HttpExceptionFilter());

      await app.init();
    })();
  }
  await initPromise;
}

export default async function handler(req: Request, res: Response) {
  await bootstrap();
  server(req, res);
}
