// src/optimization/optimization.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiOkResponse } from '@nestjs/swagger';
import { OptimizationService } from './optimization.service';
import { OptimizationRequestDto } from './dto/optimization-request.dto';
import { OptimizationResultDto } from './dto/optimization-result.dto';

@ApiTags('optimization')
@Controller('optimization')
export class OptimizationController {
  constructor(private readonly optimizationService: OptimizationService) {}

  @Post()
  @ApiOperation({
    summary: 'Optimiza una lista de compras dado un presupuesto',
    description:
      'Resuelve un problema de mochila 0/1 combinando ahorro y sostenibilidad según el modo elegido.',
  })
  @ApiOkResponse({
    type: OptimizationResultDto,
    description: 'Resultado de la optimización',
  })
  optimize(@Body() dto: OptimizationRequestDto): OptimizationResultDto {
    return this.optimizationService.optimize(dto);
  }
}
