import { ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { PlansService } from './plans.service';

@ApiTags('plans') // agrupa estas rutas en Swagger
@Controller('plans') // rutas /api/plans
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get() // GET /api/plans
  findAll() {
    return this.plansService.findAll();
  }
}
