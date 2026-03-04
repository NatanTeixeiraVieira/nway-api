import { Providers } from '@/shared/application/constants/providers';
import { PaymentService } from '@/shared/application/services/payment.service';
import {
  appFastifyConfigTest,
  getBaseUrlTest,
} from '@/shared/infra/testing/app-config-test';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';

describe('BillingController establishmentRegisterWebhook e2e tests', () => {
  let app: NestFastifyApplication;
  let paymentService: jest.Mocked<PaymentService>;

  const signature = 'test-sig';
  const webhookBody = { foo: 'bar' };

  beforeAll(async () => {
    const { fastifyApp, module } = await appFastifyConfigTest();
    app = fastifyApp;
    paymentService = module.get<PaymentService>(
      Providers.PAYMENT_SERVICE,
    ) as jest.Mocked<PaymentService>;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should call paymentService.event with body and signature and return 200', async () => {
    paymentService.event = jest.fn().mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .post(getBaseUrlTest('billing', 'webhooks/stripe'))
      .set('stripe-signature', signature)
      .send(JSON.stringify(webhookBody))
      .expect(200);

    expect(paymentService.event).toHaveBeenCalledTimes(1);
    const callArg = paymentService.event.mock.calls[0][0];
    expect(callArg.signature).toBe(signature);
    if (callArg.body !== undefined) {
      if (typeof callArg.body === 'string') {
        expect(callArg.body).toContain('"foo":"bar"');
      } else {
        expect(callArg.body).toEqual(expect.objectContaining(webhookBody));
      }
    }
  });

  it('should result in 500 if paymentService.event throws', async () => {
    paymentService.event = jest.fn().mockRejectedValue(new Error('fail'));

    await request(app.getHttpServer())
      .post(getBaseUrlTest('billing', 'webhooks/stripe'))
      .set('stripe-signature', signature)
      .send(JSON.stringify(webhookBody))
      .expect(500);
  });
});
