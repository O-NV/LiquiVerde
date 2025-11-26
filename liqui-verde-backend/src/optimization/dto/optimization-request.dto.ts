import { ApiProperty } from '@nestjs/swagger';
import { OptimizationItemDto } from './optimization-item.dto';
import { OptimizationWeightsDto } from './optimization-weights.dto';

export class OptimizationRequestDto {
  @ApiProperty({
    description:
      'Presupuesto máximo disponible para la lista (misma moneda que los precios).',
    example: 20000,
  })
  budget!: number;

  @ApiProperty({
    description:
      'Preferencia del usuario sobre si priorizar ahorro o sostenibilidad.',
    type: () => OptimizationWeightsDto,
    required: false,
  })
  weights?: OptimizationWeightsDto;

  @ApiProperty({
    description: 'Ítems a optimizar (productos de la lista de compras).',
    type: () => [OptimizationItemDto],
  })
  items!: OptimizationItemDto[];
}
