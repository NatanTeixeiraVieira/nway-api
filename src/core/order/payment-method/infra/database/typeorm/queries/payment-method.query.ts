import {
  ActiveEstablishmentPaymentMethod,
  FindCustomPaymentMethodsByEstablishmentIdDefault,
  FindPaymentMethodsPaginated,
  PaymentMethodDefault,
  PaymentMethodQuery,
} from '@/core/order/payment-method/application/queries/payment-method.query';
import { EstablishmentPaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/establishment-payment-methods.schema';
import { PaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/payment-method.schema';
import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class PaymentMethodTypeOrmQuery implements PaymentMethodQuery {
  constructor(
    @InjectRepository(EstablishmentPaymentMethodsSchema)
    private readonly establishmentPaymentMethodRepository: Repository<EstablishmentPaymentMethodsSchema>,
    @InjectRepository(PaymentMethodsSchema)
    private readonly paymentMethodRepository: Repository<PaymentMethodsSchema>,
  ) {}

  async findCustomPaymentMethodsByEstablishmentIdPaginated(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindPaymentMethodsPaginated> {
    const queryBuilder = this.establishmentPaymentMethodRepository
      .createQueryBuilder('c')
      .select(['c.id', 'c.name', 'c.active'])
      .where('c.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('c.paymentMethod IS NULL');

    const paymentMethods = await paginate(queryBuilder, pagination);

    return paymentMethods;
  }

  async findCustomPaymentMethodsByEstablishmentIdDefault(
    establishmentId: Id,
  ): Promise<[FindCustomPaymentMethodsByEstablishmentIdDefault[], number]> {
    const queryBuilder = this.paymentMethodRepository
      .createQueryBuilder('pm')
      .select(['pm.id', 'pm.name', 'pm.code'])
      .leftJoinAndSelect(
        'pm.establishmentPaymentMethods',
        'epm',
        'epm.paymentMethod.id = pm.id AND epm.establishmentId = :establishmentId',
        { establishmentId: establishmentId.value },
      );

    const [paymentMethods, totalItems] = await queryBuilder.getManyAndCount();

    return [
      paymentMethods.map(({ establishmentPaymentMethods, ...rest }) => ({
        ...rest,
        establishmentPaymentMethodId: establishmentPaymentMethods[0]?.id,
        active: establishmentPaymentMethods[0]?.active,
      })),
      totalItems,
    ];
  }

  async findPaymentMethodDefaultById(
    id: Id,
  ): Promise<PaymentMethodDefault | null> {
    return await this.paymentMethodRepository.findOne({
      select: ['id', 'name', 'code'],
      where: { id: id.value },
    });
  }

  async paymentMethodDefaulExistsByIdAndEstablishmentId(
    id: Id,
    establishmentId: Id,
  ): Promise<boolean> {
    return await this.paymentMethodRepository.existsBy({
      id: id.value,
      establishmentPaymentMethods: { establishmentId: establishmentId.value },
    });
  }

  async findActiveByEstablishmentId(
    establishmentId: Id,
  ): Promise<ActiveEstablishmentPaymentMethod[]> {
    const paymentMethods = await this.establishmentPaymentMethodRepository
      .createQueryBuilder('epm')
      .leftJoinAndSelect('epm.paymentMethod', 'pm')
      .where('epm.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('epm.active = true')
      .getMany();

    return paymentMethods.map((epm) => ({
      id: epm.id,
      name: epm.name,
      code: epm.paymentMethod?.code ?? null,
    }));
  }
}
