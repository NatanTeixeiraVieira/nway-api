import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { PaymentStripeService } from '@/shared/infra/services/payment/stripe/payment-stripe.service';
import Stripe from 'stripe';

jest.mock('stripe');

describe('PaymentStripeService unit tests', () => {
  let service: PaymentStripeService;
  let envConfigService: jest.Mocked<EnvConfigService>;
  let stripeMock: any;

  beforeEach(() => {
    stripeMock = {
      checkout: {
        sessions: {
          create: jest.fn(),
        },
      },
      webhooks: {
        constructEvent: jest.fn(),
      },
      subscriptions: {
        retrieve: jest.fn(),
      },
    };

    (Stripe as unknown as jest.Mock).mockImplementation(() => stripeMock);

    envConfigService = {
      getPaymentGatewaySecret: jest.fn().mockReturnValue('stripe-secret'),
      getPaymentGatewayWebhookSecret: jest
        .fn()
        .mockReturnValue('webhook-secret'),
    } as any;

    service = new PaymentStripeService(envConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createSubscription', () => {
    it('should create a checkout session and return the session URL', async () => {
      stripeMock.checkout.sessions.create.mockResolvedValue({
        url: 'https://checkout.stripe.com/session/test',
      });

      const result = await service.createSubscription({
        id: 'internal-id',
        planId: 'price_123',
        successUrl: 'https://success.com',
        cancelUrl: 'https://cancel.com',
      });

      expect(stripeMock.checkout.sessions.create).toHaveBeenCalledWith({
        line_items: [
          {
            price: 'price_123',
            quantity: 1,
          },
        ],
        mode: 'subscription',
        payment_method_types: ['card'],
        success_url: 'https://success.com',
        cancel_url: 'https://cancel.com',
        metadata: {
          id: 'internal-id',
        },
      });

      expect(result).toEqual({
        url: 'https://checkout.stripe.com/session/test',
      });
    });
  });

  describe('event', () => {
    it('should call onSubscriptionSuccess when checkout.session.completed and payment is paid', async () => {
      const mockEvent = {
        type: 'checkout.session.completed',
        data: {
          object: {
            payment_status: 'paid',
            metadata: { id: 'internal-id' },
            customer_details: {
              email: 'customer@test.com',
              name: 'John Doe',
            },
            subscription: 'sub_123',
          },
        },
      };

      stripeMock.webhooks.constructEvent.mockReturnValue(mockEvent);

      stripeMock.subscriptions.retrieve.mockResolvedValue({
        items: {
          data: [
            {
              current_period_end: 1700000000,
            },
          ],
        },
      });

      const onSuccess = jest.fn();

      await service.event({
        body: 'raw-body',
        signature: 'signature',
        onSubscriptionSuccess: onSuccess,
        onCancelSignature: jest.fn(),
        onError: jest.fn(),
      });

      expect(stripeMock.webhooks.constructEvent).toHaveBeenCalledWith(
        'raw-body',
        'signature',
        'webhook-secret',
      );

      expect(stripeMock.subscriptions.retrieve).toHaveBeenCalledWith('sub_123');

      expect(onSuccess).toHaveBeenCalledWith({
        metadata: { id: 'internal-id' },
        payer: {
          email: 'customer@test.com',
          name: 'John Doe',
        },
        nextDueDate: new Date(1700000000 * 1000),
      });
    });

    it('should call onError when checkout.session.expired and payment is unpaid', async () => {
      const mockEvent = {
        type: 'checkout.session.expired',
        data: {
          object: {
            payment_status: 'unpaid',
            metadata: { id: 'internal-id' },
          },
        },
      };

      stripeMock.webhooks.constructEvent.mockReturnValue(mockEvent);

      const onError = jest.fn();

      await service.event({
        body: 'raw-body',
        signature: 'signature',
        onSubscriptionSuccess: jest.fn(),
        onCancelSignature: jest.fn(),
        onError,
      });

      expect(onError).toHaveBeenCalled();
    });

    it('should call onCancel when customer.subscription.deleted event occurs', async () => {
      const mockEvent = {
        type: 'customer.subscription.deleted',
        data: {
          object: {},
        },
      };

      stripeMock.webhooks.constructEvent.mockReturnValue(mockEvent);

      const onCancel = jest.fn();

      await service.event({
        body: 'raw-body',
        signature: 'signature',
        onSubscriptionSuccess: jest.fn(),
        onCancelSignature: onCancel,
        onError: jest.fn(),
      });

      expect(onCancel).toHaveBeenCalled();
    });

    it('should not call onSubscriptionSuccess if payment is not paid', async () => {
      const mockEvent = {
        type: 'checkout.session.completed',
        data: {
          object: {
            payment_status: 'unpaid',
          },
        },
      };

      stripeMock.webhooks.constructEvent.mockReturnValue(mockEvent);

      const onSuccess = jest.fn();

      await service.event({
        body: 'raw-body',
        signature: 'signature',
        onSubscriptionSuccess: onSuccess,
        onCancelSignature: jest.fn(),
        onError: jest.fn(),
      });

      expect(onSuccess).not.toHaveBeenCalled();
    });
  });
});
