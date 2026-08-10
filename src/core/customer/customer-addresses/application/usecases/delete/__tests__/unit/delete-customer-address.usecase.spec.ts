import { CustomerAddressErrorCodeApp } from '@/core/customer/customer-addresses/application/error/code/customer-address-error-code-app';
import { DeleteCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/delete/delete-customer-address.usecase';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressDataBuilder } from '@/core/customer/customer-addresses/domain/testing/helpers/customer-address-data-builder';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeleteCustomerAddressUseCase unit tests', () => {
  let sut: DeleteCustomerAddressUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let customerAddressRepository: jest.Mocked<CustomerAddressRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const customerId = Id.ensure();

  const makeCustomer = (): CustomerContext => ({
    id: customerId.value,
    isEnabled: true,
    permissions: [],
    context: 'customer',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    customerAddressRepository = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findByCustomerId: jest.fn(),
      findDefaultByCustomerId: jest.fn(),
    } as unknown as jest.Mocked<CustomerAddressRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new DeleteCustomerAddressUseCase(
      uow,
      customerAddressRepository,
      loggedUserService,
    );
  });

  it('should throw NotFoundError when the address does not belong to the customer', async () => {
    customerAddressRepository.findById.mockResolvedValueOnce(null);

    await expect(sut.execute({ id: Id.ensure().value })).rejects.toThrow(
      new NotFoundError(CustomerAddressErrorCodeApp.CUSTOMER_ADDRESS_NOT_FOUND),
    );

    expect(customerAddressRepository.delete).not.toHaveBeenCalled();
  });

  it('should not promote another address when the deleted one was not the default', async () => {
    const address = CustomerAddressDataBuilder({
      customerId,
      isDefault: false,
    });
    customerAddressRepository.findById.mockResolvedValueOnce(address);

    await sut.execute({ id: address.id.value });

    expect(customerAddressRepository.delete).toHaveBeenCalledWith(address);
    expect(customerAddressRepository.findByCustomerId).not.toHaveBeenCalled();
    expect(customerAddressRepository.update).not.toHaveBeenCalled();
  });

  it('should promote the oldest remaining address when the deleted one was the default', async () => {
    const address = CustomerAddressDataBuilder({
      customerId,
      isDefault: true,
    });
    const remaining = CustomerAddressDataBuilder({
      customerId,
      isDefault: false,
    });
    customerAddressRepository.findById.mockResolvedValueOnce(address);
    customerAddressRepository.findByCustomerId.mockResolvedValueOnce([
      remaining,
    ]);

    await sut.execute({ id: address.id.value });

    expect(customerAddressRepository.delete).toHaveBeenCalledWith(address);
    expect(remaining.isDefault).toBe(true);
    expect(customerAddressRepository.update).toHaveBeenCalledWith(remaining);
  });

  it('should leave the customer without a default when no address remains', async () => {
    const address = CustomerAddressDataBuilder({
      customerId,
      isDefault: true,
    });
    customerAddressRepository.findById.mockResolvedValueOnce(address);
    customerAddressRepository.findByCustomerId.mockResolvedValueOnce([]);

    await sut.execute({ id: address.id.value });

    expect(customerAddressRepository.delete).toHaveBeenCalledWith(address);
    expect(customerAddressRepository.update).not.toHaveBeenCalled();
  });
});
