import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { OpenFoodFactsService } from './open-food-facts/open-food-facts.service';
import { OpenFoodPricesService } from './open-food-prices/open-food-prices.service';

@Module({
  imports: [HttpModule],
  providers: [OpenFoodFactsService, OpenFoodPricesService],
  exports: [OpenFoodFactsService, OpenFoodPricesService],
})
export class IntegrationsModule {}
