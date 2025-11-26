import { OptimizationItemDto } from './optimization-item.dto';
import { ApiProperty } from '@nestjs/swagger';

export class OptimizationSelectedItemDto extends OptimizationItemDto {
  @ApiProperty({
    description: 'Cantidad efectivamente seleccionada por el algoritmo',
    example: 2,
  })
  selectedQuantity: number;
}
