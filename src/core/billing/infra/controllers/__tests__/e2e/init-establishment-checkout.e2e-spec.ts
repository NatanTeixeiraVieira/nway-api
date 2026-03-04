import { BillingProviders } from '@/core/billing/application/constants/providers';
import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { InitEstablishmentRegisterCheckoutDto } from '@/core/billing/infra/dtos/init-establishment-register-checkout.dto';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';

const createMock = jest.fn().mockReturnValue({ url: 'testurl.com.br' });

jest.mock('stripe', () =>
  jest.fn().mockImplementation(() => ({
    checkout: {
      sessions: {
        create: createMock,
      },
    },
  })),
);

describe('BillingController initEstablishmentCheckout e2e tests', () => {
  let app: NestFastifyApplication;
  let body: InitEstablishmentRegisterCheckoutDto;
  let billingRepository: BillingRepository;
  const establishmentId = '550e8400-e29b-41d4-a716-446655440001';

  beforeAll(async () => {
    const { fastifyApp, module } = await appFastifyConfigTest();
    app = fastifyApp;
    billingRepository = module.get<BillingRepository>(
      BillingProviders.BILLING_REPOSITORY,
    );
  });

  beforeEach(async () => {
    body = {
      establishmentId,
    };
  });

  afterAll(async () => {
    await app.close();
  });

  it('should init establishment checkout', async () => {
    jest
      .spyOn(billingRepository, 'establishmentActiveById')
      .mockResolvedValue(true);

    const response = await request(app.getHttpServer())
      .post(getBaseUrlTest('billing', `init-establishment-checkout`))
      .send(body)
      .expect(200);

    expect(response.body.url).toBe('testurl.com.br');
  });

  it('should throw 404 when establishment is not active', async () => {
    jest
      .spyOn(billingRepository, 'establishmentActiveById')
      .mockResolvedValue(false);

    await request(app.getHttpServer())
      .post(getBaseUrlTest('billing', `init-establishment-checkout`))
      .send(body)
      .expect(404);
  });
});
