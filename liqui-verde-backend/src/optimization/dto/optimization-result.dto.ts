import { ApiProperty } from '@nestjs/swagger';
import { OptimizationSelectedItemDto } from './optimization-selected-item.dto';

export class OptimizationResultDto {
  @ApiProperty({
    description: 'Presupuesto máximo usado como capacidad de la mochila',
  })
  budget: number;

  @ApiProperty({
    description: 'Costo total de los ítems seleccionados por la optimización',
  })
  totalCost: number;

  @ApiProperty({
    description:
      'Valor total optimizado según la función de la mochila (impacto puro o impacto+ahorro, según el modo)',
  })
  totalCompositeScore: number;

  @ApiProperty({
    description:
      'Costo total de la lista original enviada por el front (sin optimizar)',
  })
  baselineCost: number;

  @ApiProperty({
    description:
      'Ahorro absoluto: baselineCost - totalCost (>= 0 si la optimización ahorra dinero)',
  })
  savingsAbsolute: number;

  @ApiProperty({
    description:
      'Ahorro relativo: savingsAbsolute / baselineCost (entre 0 y 1, o 0 si baselineCost = 0)',
  })
  savingsPercentage: number;

  @ApiProperty({
    description:
      'Impacto ambiental total de la lista original (suma de sustainabilityScore * quantity)',
  })
  baselineImpact: number;

  @ApiProperty({
    description:
      'Impacto ambiental total de la solución optimizada (suma de sustainabilityScore * selectedQuantity)',
  })
  optimizedImpact: number;

  @ApiProperty({
    description: 'Diferencia de impacto: optimizedImpact - baselineImpact',
  })
  impactDelta: number;

  @ApiProperty({ type: [OptimizationSelectedItemDto] })
  items: OptimizationSelectedItemDto[];
}
