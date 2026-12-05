import { Test, TestingModule } from '@nestjs/testing';
import { AssintantController } from './assintant.controller.js';
import { AssintantService } from './assintant.service.js';

describe('AssintantController', () => {
  let controller: AssintantController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssintantController],
      providers: [AssintantService],
    }).compile();

    controller = module.get<AssintantController>(AssintantController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
