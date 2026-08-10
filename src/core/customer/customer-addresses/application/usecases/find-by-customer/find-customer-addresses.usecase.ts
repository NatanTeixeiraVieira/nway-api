import {
  CustomerAddressListItem,
  CustomerAddressQuery,
} from '@/core/customer/customer-addresses/application/queries/customer-address.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = void;

export class FindCustomerAddressesUseCase implements UseCase<
  Input,
  CustomerAddressListItem[]
> {
  constructor(
    private readonly customerAddressQuery: CustomerAddressQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(): Promise<CustomerAddressListItem[]> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return this.customerAddressQuery.findByCustomerId(Id.ensure(loggedUser.id));
  }
}
