import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = ['http://localhost:4200'];

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  const PORT = process.env.PORT || 3000;
  await app.listen(PORT);

  console.log(`Server running on http://localhost:${PORT}`);
}
bootstrap();
