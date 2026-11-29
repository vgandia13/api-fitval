import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  Get,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard';
import { StaffGuard } from '../auth/staff.guard';
import { CreateTrainerDto } from './dto/create-trainer.dto';
import { PhotosService } from './photos.service';
import { TrainersService } from './trainers.service';

// Las reglas de la imagen: como mucho 2 MB y solo PNG, JPG o WEBP
const photoPipe = new ParseFilePipe({
  validators: [
    new MaxFileSizeValidator({
      maxSize: 2 * 1024 * 1024, // 2 MB en bytes
      message: 'La imagen no puede pasar de 2 MB',
    }),
    new FileTypeValidator({ fileType: /^image\/(png|jpeg|webp)$/ }),
  ],
});

@ApiTags('trainers') // agrupa estas rutas en Swagger
@Controller('trainers') // rutas /api/v1/trainers
export class TrainersController {
  constructor(
    private readonly trainersService: TrainersService,
    private readonly photosService: PhotosService,
  ) {}

  @Get(':id') // GET /api/v1/trainers/1 (400 si no es un número, 404 si no existe)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.trainersService.findOne(id);
  }

  @Post() // POST /api/v1/trainers → 201
  @UseGuards(AuthGuard, StaffGuard) // solo el personal
  @ApiBearerAuth() // en Swagger: esta ruta necesita token (sale un candado)
  create(@Body() dto: CreateTrainerDto) {
    return this.trainersService.create(dto);
  }

  // POST /api/v1/trainers/1/photo → guarda la foto en uploads/
  @Post(':id/photo')
  @UseGuards(AuthGuard, StaffGuard) // solo el personal
  @ApiBearerAuth() // en Swagger: esta ruta necesita token (sale un candado)
  @UseInterceptors(FileInterceptor('photo')) // el campo del formulario se llama "photo"
  async uploadPhoto(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(photoPipe) file: Express.Multer.File,
  ) {
    await this.trainersService.findOne(id); // 404 si el monitor no existe
    const url = await this.photosService.saveLocal(file);
    return this.trainersService.setPhoto(id, url);
  }
}
