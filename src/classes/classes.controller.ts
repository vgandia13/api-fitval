import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
  Version,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { StaffGuard } from '../auth/staff.guard';
import { CreateClassDto } from './dto/create-class.dto';
import { ListClassesQueryDto } from './dto/list-classes-query.dto';
import { ClassesService } from './classes.service';

@ApiTags('classes') // agrupa estas rutas en Swagger
@Controller('classes') // rutas /api/classes
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get() // GET /api/v1/classes → un array, como siempre
  findAll(@Query('activity') activity?: string) {
    return this.classesService.findAll(activity);
  }

  @Get()
  @Version('2') // GET /api/v2/classes → { data, total, page, limit, totalPages }
  findPage(@Query() query: ListClassesQueryDto) {
    return this.classesService.findPage(query);
  }

  @Get(':id') // GET /api/classes/7 (400 si no es un número)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.classesService.findOne(id);
  }

  @Post() // POST /api/classes → 201
  @UseGuards(AuthGuard, StaffGuard) // 1.º ¿quién eres?  2.º ¿eres personal?
  @ApiBearerAuth() // en Swagger: esta ruta necesita token (sale un candado)
  create(@Body() dto: CreateClassDto) {
    return this.classesService.create(dto);
  }

  @Delete(':id') // DELETE /api/classes/8 → 200, 404 o 409
  @UseGuards(AuthGuard, StaffGuard)
  @ApiBearerAuth() // en Swagger: esta ruta necesita token (sale un candado)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.classesService.remove(id);
  }
}
