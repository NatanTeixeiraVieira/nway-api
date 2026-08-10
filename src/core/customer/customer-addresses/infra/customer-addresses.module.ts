import { CustomerAddressProviders } from '@/core/customer/customer-addresses/application/constants/providers';
import { CustomerAddressOutputMapper } from '@/core/customer/customer-addresses/application/outputs/customer-address.output';
import { CustomerAddressQuery } from '@/core/customer/customer-addresses/application/queries/customer-address.query';
import { CreateCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/create/create-customer-address.usecase';
import { DeleteCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/delete/delete-customer-address.usecase';
import { FindCustomerAddressesUseCase } from '@/core/customer/customer-addresses/application/usecases/find-by-customer/find-customer-addresses.usecase';
import { SetDefaultCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/set-default/set-default-customer-address.usecase';
import { UpdateCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/update/update-customer-address.usecase';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressController } from '@/core/customer/customer-addresses/infra/controllers/customer-address.controller';
import { CustomerAddressTypeOrmQuery } from '@/core/customer/customer-addresses/infra/database/typeorm/queries/customer-address.query';
import { CustomerAddressTypeOrmRepository } from '@/core/customer/customer-addresses/infra/database/typeorm/repositories/customer-address-typeorm.repository';
import { CustomerAddressSchema } from '@/core/customer/customer-addresses/infra/database/typeorm/schemas/customer-address.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { CityQuery } from '@/shared/application/queries/city.query';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerAddressSchema]), DatabaseModule],
  controllers: [CustomerAddressController],
  providers: [
    CustomerAddressOutputMapper,
    {
      provide: CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
      useClass: CustomerAddressTypeOrmRepository,
    },
    {
      provide: CustomerAddressTypeOrmQuery,
      useClass: CustomerAddressTypeOrmQuery,
    },
    {
      provide: FindCustomerAddressesUseCase,
      useFactory: (
        customerAddressQuery: CustomerAddressQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindCustomerAddressesUseCase(
          customerAddressQuery,
          loggedUserService,
        );
      },
      inject: [CustomerAddressTypeOrmQuery, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: CreateCustomerAddressUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerAddressRepository: CustomerAddressRepository,
        cityQuery: CityQuery,
        loggedUserService: LoggedUserService,
        customerAddressOutputMapper: CustomerAddressOutputMapper,
      ) => {
        return new CreateCustomerAddressUseCase(
          uow,
          customerAddressRepository,
          cityQuery,
          loggedUserService,
          customerAddressOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
        Providers.CITY_QUERY,
        Providers.LOGGED_USER_SERVICE,
        CustomerAddressOutputMapper,
      ],
    },
    {
      provide: UpdateCustomerAddressUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerAddressRepository: CustomerAddressRepository,
        cityQuery: CityQuery,
        loggedUserService: LoggedUserService,
        customerAddressOutputMapper: CustomerAddressOutputMapper,
      ) => {
        return new UpdateCustomerAddressUseCase(
          uow,
          customerAddressRepository,
          cityQuery,
          loggedUserService,
          customerAddressOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
        Providers.CITY_QUERY,
        Providers.LOGGED_USER_SERVICE,
        CustomerAddressOutputMapper,
      ],
    },
    {
      provide: DeleteCustomerAddressUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerAddressRepository: CustomerAddressRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteCustomerAddressUseCase(
          uow,
          customerAddressRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: SetDefaultCustomerAddressUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerAddressRepository: CustomerAddressRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new SetDefaultCustomerAddressUseCase(
          uow,
          customerAddressRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
  exports: [CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY],
})
export class CustomerAddressesModule {}
