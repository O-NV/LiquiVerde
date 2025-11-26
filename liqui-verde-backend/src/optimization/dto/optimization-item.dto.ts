import { ApiProperty } from '@nestjs/swagger';

export class OptimizationItemDto {
  @ApiProperty({ description: 'Código de barras del producto' })
  barcode: string;

  @ApiProperty({
    description: 'Nombre del producto',
    nullable: true,
    required: false,
  })
  name?: string | null;

  @ApiProperty({
    description: 'Precio unitario (misma moneda que el budget)',
    example: 1990,
  })
  price: number;

  @ApiProperty({
    description: 'Cantidad deseada en la lista de compras',
    example: 2,
    default: 1,
  })
  quantity: number;

  @ApiProperty({
    description: 'Puntaje de sostenibilidad ambiental [0–1]',
    example: 0.73,
  })
  sustainabilityScore: number;
}
