import { Test, TestingModule } from '@nestjs/testing';
import { AssintantService } from './assintant.service.js';

describe('AssintantService', () => {
  let service: AssintantService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AssintantService],
    }).compile();

    service = module.get<AssintantService>(AssintantService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
