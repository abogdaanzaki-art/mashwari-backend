import { Test, TestingModule } from '@nestjs/testing';
import { AssistantServiceService } from './assistant-service.service.js';

describe('AssistantServiceService', () => {
  let service: AssistantServiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AssistantServiceService],
    }).compile();

    service = module.get<AssistantServiceService>(AssistantServiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
