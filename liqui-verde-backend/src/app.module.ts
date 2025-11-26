import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { OptimizationModule } from './optimization/optimization.module';
import { SustainabilityModule } from './sustainability/sustainability.module';
import { IntegrationsModule } from './integrations/integrations.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ProductsModule,
    IntegrationsModule,
    OptimizationModule,
    SustainabilityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
