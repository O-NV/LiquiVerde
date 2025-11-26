import { Test, TestingModule } from '@nestjs/testing';
import { OptimizationController } from './optimization.controller';
import { OptimizationService } from './optimization.service';

describe('OptimizationController', () => {
  let controller: OptimizationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OptimizationController],
      providers: [OptimizationService],
    }).compile();

    controller = module.get<OptimizationController>(OptimizationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
