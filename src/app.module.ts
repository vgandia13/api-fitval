import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { ClassesModule } from './classes/classes.module';
import { DatabaseModule } from './database/database.module';
import { PlansModule } from './plans/plans.module';
import { UsersModule } from './users/users.module';
import { TrainersModule } from './trainers/trainers.module';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 20 }], // 20 peticiones cada 60 segundos
      errorMessage: 'Demasiadas peticiones. Espera un poco.',
    }),
    DatabaseModule, // para que AppController pueda pedir el Pool
    PlansModule,
    ClassesModule,
    UsersModule,
    AuthModule,
    TrainersModule,
  ],
  controllers: [AppController],
  providers: [
    // Activa el límite en TODAS las rutas
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
