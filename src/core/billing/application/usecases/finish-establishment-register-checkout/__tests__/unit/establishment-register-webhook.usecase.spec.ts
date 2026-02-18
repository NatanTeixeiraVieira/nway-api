import { EstablishmentPaymentCompletedService } from '@/core/billing/application/services/establishment-payment-completed.service';
import { EstablishmentRegisterWebhookUseCase } from '@/core/billing/application/usecases/finish-establishment-register-checkout/establishment-register-webhook.usecase';
import {
  OnSubscriptionSuccessParams,
  PaymentService,
} from '@/shared/application/services/payment.service';

describe('EstablishmentRegisterWebhookUseCase', () => {
  let sut: EstablishmentRegisterWebhookUseCase;
  let mockPaymentService: jest.Mocked<PaymentService>;
  let mockEstablishmentPaymentCompletedService: jest.Mocked<EstablishmentPaymentCompletedService>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPaymentService = {
      event: jest.fn(),
      createSubscription: jest.fn(),
    } as unknown as jest.Mocked<PaymentService>;

    mockEstablishmentPaymentCompletedService = {
      activate: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentPaymentCompletedService>;

    sut = new EstablishmentRegisterWebhookUseCase(
      mockPaymentService,
      mockEstablishmentPaymentCompletedService,
    );
  });

  it('should call paymentService.event with correct body and signature', async () => {
    mockPaymentService.event.mockResolvedValue(undefined);

    await sut.execute({ body: { raw: 'data' }, signature: 'sig-abc' });

    expect(mockPaymentService.event).toHaveBeenCalledTimes(1);
    expect(mockPaymentService.event).toHaveBeenCalledWith(
      expect.objectContaining({
        body: { raw: 'data' },
        signature: 'sig-abc',
      }),
    );
  });

  it('should pass onSubscriptionSuccess, onCancelSignature and onError callbacks', async () => {
    mockPaymentService.event.mockResolvedValue(undefined);

    await sut.execute({ body: {}, signature: 'sig' });

    const callArg = mockPaymentService.event.mock.calls[0][0];
    expect(typeof callArg.onSubscriptionSuccess).toBe('function');
    expect(typeof callArg.onCancelSignature).toBe('function');
    expect(typeof callArg.onError).toBe('function');
  });

  it('should call establishmentPaymentCompletedService.activate with correct params when onSubscriptionSuccess is triggered', async () => {
    mockPaymentService.event.mockImplementation(
      async ({ onSubscriptionSuccess }) => {
        await onSubscriptionSuccess({
          metadata: { id: 'estab-42' },
          payer: { email: 'john@example.com', name: 'John Doe' },
          nextDueDate: new Date('2025-01-01'),
        } as OnSubscriptionSuccessParams<{ id: string }>);
      },
    );

    mockEstablishmentPaymentCompletedService.activate.mockResolvedValue(
      undefined,
    );

    await sut.execute({ body: {}, signature: 'sig' });

    expect(
      mockEstablishmentPaymentCompletedService.activate,
    ).toHaveBeenCalledWith({
      establishmentId: 'estab-42',
      payerEmail: 'john@example.com',
      payerName: 'John Doe',
      nextDueDate: new Date('2025-01-01'),
    });
  });

  it('should not call activate when onCancelSignature is triggered', async () => {
    mockPaymentService.event.mockImplementation(
      async ({ onCancelSignature }) => {
        await onCancelSignature();
      },
    );

    await sut.execute({ body: {}, signature: 'sig' });

    expect(
      mockEstablishmentPaymentCompletedService.activate,
    ).not.toHaveBeenCalled();
  });

  it('should not call activate when onError is triggered', async () => {
    mockPaymentService.event.mockImplementation(async ({ onError }) => {
      onError?.();
    });

    await sut.execute({ body: {}, signature: 'sig' });

    expect(
      mockEstablishmentPaymentCompletedService.activate,
    ).not.toHaveBeenCalled();
  });

  it('should propagate errors thrown by paymentService.event', async () => {
    mockPaymentService.event.mockRejectedValue(new Error('Webhook error'));

    await expect(sut.execute({ body: {}, signature: 'sig' })).rejects.toThrow(
      'Webhook error',
    );
  });

  it('should propagate errors thrown by activate inside onSubscriptionSuccess', async () => {
    mockPaymentService.event.mockImplementation(
      async ({ onSubscriptionSuccess }) => {
        await onSubscriptionSuccess({
          metadata: { id: 'estab-1' },
          payer: { email: 'a@b.com', name: 'A' },
          nextDueDate: new Date(),
        } as OnSubscriptionSuccessParams<{ id: string }>);
      },
    );

    mockEstablishmentPaymentCompletedService.activate.mockRejectedValue(
      new Error('Activation failed'),
    );

    await expect(sut.execute({ body: {}, signature: 'sig' })).rejects.toThrow(
      'Activation failed',
    );
  });

  it('should bind onSuccess with correct this context so activate receives establishment data', async () => {
    const nextDueDate = new Date('2026-06-01');

    mockPaymentService.event.mockImplementation(
      async ({ onSubscriptionSuccess }) => {
        await onSubscriptionSuccess({
          metadata: { id: 'estab-bind-test' },
          payer: { email: 'bind@test.com', name: 'Bind Test' },
          nextDueDate,
        } as OnSubscriptionSuccessParams<{ id: string }>);
      },
    );

    mockEstablishmentPaymentCompletedService.activate.mockResolvedValue(
      undefined,
    );

    await sut.execute({ body: {}, signature: 'sig' });

    expect(
      mockEstablishmentPaymentCompletedService.activate,
    ).toHaveBeenCalledWith({
      establishmentId: 'estab-bind-test',
      payerEmail: 'bind@test.com',
      payerName: 'Bind Test',
      nextDueDate,
    });
  });
});
