import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { IntegrationsModule } from 'src/integrations/integrations.module';
import { SustainabilityModule } from 'src/sustainability/sustainability.module';

@Module({
  imports: [IntegrationsModule, SustainabilityModule],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
