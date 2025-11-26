import { Controller, Get, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductAggregatedDto } from './dto/product-aggregated.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get(':barcode') async getByBarcode(
    @Param('barcode') barcode: string,
  ): Promise<ProductAggregatedDto> {
    return this.productsService.getProductByBarcode(barcode);
  }
}
