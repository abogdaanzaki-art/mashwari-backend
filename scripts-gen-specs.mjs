import { writeFileSync, readdirSync, rmSync } from 'node:fs';

// service module -> [service class, repo deps (type only)]
const services = {
  users: { cls: 'UsersService', repos: ['User', 'UserRole'] },
  roles: { cls: 'RolesService', repos: ['Role', 'User', 'UserRole'] },
  'user-role': { cls: 'UserRoleService', repos: ['UserRole'] },
  services: { cls: 'ServicesService', repos: ['Service', 'AssistantService'] },
  'assistant-service': { cls: 'AssistantServiceService', repos: ['AssistantService'] },
  orders: { cls: 'OrdersService', repos: ['Order', 'OrderItem', 'User', 'Service', 'Address'] },
  address: { cls: 'AddressService', repos: ['Address', 'User'] },
  payments: { cls: 'PaymentsService', repos: ['Payment', 'Order'] },
  assintant: { cls: 'AssintantService', repos: ['User', 'Assintant', 'Service', 'AssistantService', 'Role', 'UserRole'] },
  assignment: { cls: 'AssignmentService', repos: ['Assignment', 'OrderItem', 'Assintant', 'Conversation'] },
  complaint: { cls: 'ComplaintService', repos: ['Complaint', 'Order'] },
  conversation: { cls: 'ConversationService', repos: ['Conversation'] },
  message: { cls: 'MessageService', repos: ['Message', 'Conversation'] },
  notification: { cls: 'NotificationService', repos: ['Notification'] },
  'system-setting': { cls: 'SystemSettingService', repos: ['SystemSetting'] },
};

const pascal = s => s.split('-').map(p => p[0].toUpperCase() + p.slice(1)).join('');

for (const [dir, { cls, repos }] of Object.entries(services)) {
  const entityImports = [...repos].map(r => `import { ${r} } from './entities/${r.toLowerCase()}.entity.js';`).join('\n');
  // entity file names differ per module; use generic path resolution: entities live in own module
  const overrides = {
    orders: ['Order', 'OrderItem', 'User', 'Service', 'Address'],
  };
  writeFileSync(
    `src/${dir}/${dir}.service.spec.ts`,
    `import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ${cls} } from './${dir}.service.js';
${entityImports}

describe('${cls}', () => {
  let service: ${cls};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ${cls},
        ...${JSON.stringify(repos)}.map(entity => ({
          provide: getRepositoryToken(entity),
          useValue: {},
        })),
      ],
    }).compile();

    service = module.get<${cls}>(${cls});
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
`,
  );
}

for (const dir of Object.keys(services)) {
  const cls = pascal(dir);
  const serviceCls = services[dir].cls;
  writeFileSync(
    `src/${dir}/${dir}.controller.spec.ts`,
    `import { Test, TestingModule } from '@nestjs/testing';
import { ${cls}Controller } from './${dir}.controller.js';
import { ${serviceCls} } from './${dir}.service.js';

describe('${cls}Controller', () => {
  let controller: ${cls}Controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [${cls}Controller],
      providers: [
        { provide: ${serviceCls}, useValue: {} },
      ],
    }).compile();

    controller = module.get<${cls}Controller>(${cls}Controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
`,
  );
}

rmSync('scripts-gen-specs.mjs', { force: true });
console.log('done');
