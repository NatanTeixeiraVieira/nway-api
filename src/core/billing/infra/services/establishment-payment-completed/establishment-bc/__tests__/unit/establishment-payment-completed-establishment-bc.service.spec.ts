import { ActivateParams } from '@/core/billing/application/services/establishment-payment-completed.service';
import { EstablishmentPaymentCompletedEstablishmentBCService } from '@/core/billing/infra/services/establishment-payment-completed/establishment-bc/establishment-payment-completed-establishment-bc.service';
import { ActivateEstablishmentService } from '@/core/establishment/company/application/services/activate-establishment.service';

describe('EstablishmentPaymentCompletedEstablishmentBCService unit tests', () => {
  let sut: EstablishmentPaymentCompletedEstablishmentBCService;
  let mockActivateEstablishmentService: jest.Mocked<ActivateEstablishmentService>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockActivateEstablishmentService = {
      finish: jest.fn(),
    } as unknown as jest.Mocked<ActivateEstablishmentService>;

    sut = new EstablishmentPaymentCompletedEstablishmentBCService(
      mockActivateEstablishmentService,
    );
  });

  it('should call finish with the correct params', async () => {
    mockActivateEstablishmentService.finish.mockResolvedValue(undefined);

    const params: ActivateParams = {
      establishmentId: 'estab-1',
      payerEmail: 'john@example.com',
      payerName: 'John Doe',
      nextDueDate: new Date('2025-06-01'),
    };

    await sut.activate(params);

    expect(mockActivateEstablishmentService.finish).toHaveBeenCalledWith(
      params,
    );
    expect(mockActivateEstablishmentService.finish).toHaveBeenCalledTimes(1);
  });

  it('should propagate errors thrown by finish', async () => {
    mockActivateEstablishmentService.finish.mockRejectedValue(
      new Error('finish failed'),
    );

    await expect(
      sut.activate({
        establishmentId: 'estab-1',
        payerEmail: 'john@example.com',
        payerName: 'John Doe',
        nextDueDate: new Date(),
      }),
    ).rejects.toThrow('finish failed');
  });

  it('should resolve without returning a value', async () => {
    mockActivateEstablishmentService.finish.mockResolvedValue(undefined);

    const result = await sut.activate({
      establishmentId: 'estab-2',
      payerEmail: 'jane@example.com',
      payerName: 'Jane Doe',
      nextDueDate: new Date(),
    });

    expect(result).toBeUndefined();
  });
});
