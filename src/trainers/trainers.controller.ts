import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { StaffGuard } from '../auth/staff.guard';
import { CreateTrainerDto } from './dto/create-trainer.dto';
import { TrainersService } from './trainers.service';

@Controller('trainers') // rutas /api/v1/trainers
export class TrainersController {
  constructor(private readonly trainersService: TrainersService) {}

  @Get(':id') // GET /api/v1/trainers/1 (400 si no es un número, 404 si no existe)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.trainersService.findOne(id);
  }

  @Post() // POST /api/v1/trainers → 201
  @UseGuards(AuthGuard, StaffGuard) // solo el personal
  create(@Body() dto: CreateTrainerDto) {
    return this.trainersService.create(dto);
  }
}
