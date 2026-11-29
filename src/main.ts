import { existsSync } from 'node:fs'; // existsSync: ¿existe este archivo?
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configureApp } from './app.config';

// En tu ordenador, lee el .env. En Render no hay .env: las variables las pone Render.
if (existsSync('.env')) process.loadEnvFile();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // En Render, las peticiones llegan a través de un proxy:
  // así Express ve la IP de verdad de cada cliente
  app.set('trust proxy', 1);

  configureApp(app); // prefijo /api y validación

  // Documentación en http://localhost:3000/docs
  const config = new DocumentBuilder()
    .setTitle('API de FitVal') // título de la página
    .setDescription(
      'Planes, clases, monitores, registro y login del gimnasio FitVal',
    )
    .setVersion('1.0')
    .addBearerAuth() // la API usa tokens "Bearer"
    .build();
  const document = SwaggerModule.createDocument(app, config); // lee controladores y DTO
  SwaggerModule.setup('docs', app, document); // publica la página en /docs

  // Archivos tal cual: las fotos en /uploads/... (después de helmet, para que lleve sus cabeceras)
  app.useStaticAssets('uploads', { prefix: '/uploads' });
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
