import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

import { ValidationPipe } from '@nestjs/common';
import { RequestContextMiddleware } from '../src/common/context/request.context.middleware.js';



async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks(); // cleanly releases ports on restart

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips extra fields
      forbidNonWhitelisted: false, // throw error on extra fields
      transform: true, // auto-transform payloads to DTO instances
    }),
  );

  // use correlation ID middleware
  app.use(new RequestContextMiddleware().use);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
