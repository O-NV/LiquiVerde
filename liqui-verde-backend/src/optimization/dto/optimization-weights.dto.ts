import { ApiProperty } from '@nestjs/swagger';
import { OptimizationWeightMode } from 'src/shared/enums/optimization-weight-mode.enum';

export class OptimizationWeightsDto {
  @ApiProperty({
    description:
      'Modo de optimización: balanceado, priorizar ahorro o priorizar sostenibilidad.',
    enum: OptimizationWeightMode,
    example: OptimizationWeightMode.IMPACT_ONLY,
    required: false,
  })
  mode?: OptimizationWeightMode;
}
