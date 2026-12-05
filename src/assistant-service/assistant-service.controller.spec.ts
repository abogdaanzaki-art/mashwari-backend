import { Test, TestingModule } from '@nestjs/testing';
import { AssistantServiceController } from './assistant-service.controller.js';
import { AssistantServiceService } from './assistant-service.service.js';

describe('AssistantServiceController', () => {
  let controller: AssistantServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssistantServiceController],
      providers: [AssistantServiceService],
    }).compile();

    controller = module.get<AssistantServiceController>(AssistantServiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
