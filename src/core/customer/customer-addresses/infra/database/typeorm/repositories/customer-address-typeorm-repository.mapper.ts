import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { CustomerAddressSchema } from '@/core/customer/customer-addresses/infra/database/typeorm/schemas/customer-address.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';

export class CustomerAddressTypeOrmRepositoryMapper {
  static toEntity(schema: CustomerAddressSchema): CustomerAddress {
    return new CustomerAddress({
      id: schema.id,
      customerId: Id.ensure(schema.customerId),
      name: schema.name,
      postalCode: PostalCode.ensure(schema.postalCode),
      street: schema.street,
      streetNumber: schema.streetNumber,
      complement: schema.complement,
      neighborhood: schema.neighborhood,
      cityId: Id.ensure(schema.city.id),
      isDefault: schema.isDefault,
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        deletedAt: schema.deletedAt,
      },
    });
  }

  static toEntityList(schemas: CustomerAddressSchema[]): CustomerAddress[] {
    return schemas.map((schema) => this.toEntity(schema));
  }

  static toSchema(aggregate: CustomerAddress): CustomerAddressSchema {
    return new CustomerAddressSchema({
      id: aggregate.id.value,
      customerId: aggregate.customerId.value,
      name: aggregate.name,
      postalCode: aggregate.postalCode.value,
      street: aggregate.street,
      streetNumber: aggregate.streetNumber,
      complement: aggregate.complement,
      neighborhood: aggregate.neighborhood,
      city: CitySchema.from({ id: aggregate.cityId.value }),
      isDefault: aggregate.isDefault,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
    });
  }
}
