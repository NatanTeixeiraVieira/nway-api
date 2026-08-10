import { CustomerAddressErrorCodeApp } from '@/core/customer/customer-addresses/application/error/code/customer-address-error-code-app';
import { SetDefaultCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/set-default/set-default-customer-address.usecase';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressDataBuilder } from '@/core/customer/customer-addresses/domain/testing/helpers/customer-address-data-builder';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('SetDefaultCustomerAddressUseCase unit tests', () => {
  let sut: SetDefaultCustomerAddressUseCase;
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

    sut = new SetDefaultCustomerAddressUseCase(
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

    expect(customerAddressRepository.update).not.toHaveBeenCalled();
  });

  it('should do nothing when the address is already the default one', async () => {
    const address = CustomerAddressDataBuilder({
      customerId,
      isDefault: true,
    });
    customerAddressRepository.findById.mockResolvedValueOnce(address);

    await sut.execute({ id: address.id.value });

    expect(
      customerAddressRepository.findDefaultByCustomerId,
    ).not.toHaveBeenCalled();
    expect(customerAddressRepository.update).not.toHaveBeenCalled();
    expect(uow.do).not.toHaveBeenCalled();
  });

  it('should unmark the previous default address and mark the new one', async () => {
    const previousDefault = CustomerAddressDataBuilder({
      customerId,
      isDefault: true,
    });
    const target = CustomerAddressDataBuilder({
      customerId,
      isDefault: false,
    });

    customerAddressRepository.findById.mockResolvedValueOnce(target);
    customerAddressRepository.findDefaultByCustomerId.mockResolvedValueOnce(
      previousDefault,
    );

    await sut.execute({ id: target.id.value });

    expect(previousDefault.isDefault).toBe(false);
    expect(target.isDefault).toBe(true);
    expect(customerAddressRepository.update).toHaveBeenCalledTimes(2);
    expect(customerAddressRepository.update).toHaveBeenNthCalledWith(
      1,
      previousDefault,
    );
    expect(customerAddressRepository.update).toHaveBeenNthCalledWith(2, target);
  });
});
