import {
  CustomerOrderListItem,
  FindCustomerOrdersPaginated,
  FindCustomerOrdersPaginatedParams,
  FindOrdersPaginated,
  FindOrdersPaginatedParams,
  OrderDetail,
  OrderQuery,
} from '@/core/order/order/application/queries/order.query';
import { OrderListingFilters } from '@/core/order/order/infra/database/typeorm/queries/order-listing-filters';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { EstablishmentPaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/establishment-payment-methods.schema';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { PaginationOutputMapper } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

type RawOrderListRow = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string | null;
  itemsCount: string;
  value: string;
  deliveryValue: string;
  finalValue: string;
  statusId: string;
  statusName: string;
  statusColor: string;
  paymentMethodName: string;
  canceledAt: Date | null;
  createdAt: Date;
};

type RawOrderDetailRow = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  deliveryPostalCode: string;
  deliveryStreet: string;
  deliveryStreetNumber: string | null;
  deliveryComplement: string | null;
  deliveryNeighborhood: string | null;
  deliveryCityName: string | null;
  deliveryStateUf: string | null;
  statusId: string;
  statusName: string;
  statusColor: string;
  statusIsFinal: boolean;
  paymentMethodName: string;
  value: string;
  deliveryValue: string;
  finalValue: string;
  observation: string | null;
  cancelationReason: string | null;
  canceledAt: Date | null;
  createdAt: Date;
};

type RawCustomerOrderListRow = {
  id: string;
  orderNumber: number;
  establishmentId: string;
  establishmentName: string;
  value: string;
  deliveryValue: string;
  finalValue: string;
  statusName: string;
  statusColor: string;
  statusAllowCancellation: boolean;
  paymentMethodName: string;
  deliveryPostalCode: string;
  deliveryStreet: string;
  deliveryStreetNumber: string | null;
  deliveryComplement: string | null;
  deliveryNeighborhood: string | null;
  canceledAt: Date | null;
  createdAt: Date;
};

export class OrderTypeOrmQuery implements OrderQuery {
  constructor(
    @InjectRepository(OrderSchema)
    private readonly orderRepository: Repository<OrderSchema>,
    @InjectRepository(OrderItemSchema)
    private readonly orderItemRepository: Repository<OrderItemSchema>,
  ) {}

  async findOrdersByEstablishmentIdPaginated(
    establishmentId: Id,
    params: FindOrdersPaginatedParams,
  ): Promise<FindOrdersPaginated> {
    const queryBuilder = this.orderRepository
      .createQueryBuilder('o')
      .leftJoin(CustomerSchema, 'customer', 'customer.id = o.customerId')
      .leftJoin(StatusSchema, 'status', 'status.id = o.statusId')
      .leftJoin(
        EstablishmentPaymentMethodsSchema,
        'paymentMethod',
        'paymentMethod.id = o.establishmentPaymentMethodId',
      )
      .select('o.id', 'id')
      .addSelect('o.orderNumber', 'orderNumber')
      .addSelect('o.value', 'value')
      .addSelect('o.deliveryValue', 'deliveryValue')
      .addSelect('o.finalValue', 'finalValue')
      .addSelect('o.createdAt', 'createdAt')
      .addSelect('o.statusId', 'statusId')
      .addSelect('customer.name', 'customerName')
      .addSelect('customer.phoneNumber', 'customerPhone')
      .addSelect('status.name', 'statusName')
      .addSelect('status.color', 'statusColor')
      .addSelect('paymentMethod.name', 'paymentMethodName')
      .addSelect(
        '(SELECT COUNT(*)::int FROM order_items oi WHERE oi.order_id = o.id)',
        'itemsCount',
      )
      .addSelect('o.canceledAt', 'canceledAt')
      .where('o.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    if (params.search) {
      const search = `%${params.search}%`;
      queryBuilder.andWhere(
        '(o.order_number::text ILIKE :search OR customer.name ILIKE :search OR customer.responsible_phone ILIKE :search)',
        { search },
      );
    }

    if (params.statusId) {
      queryBuilder.andWhere('o.statusId = :statusId', {
        statusId: params.statusId,
      });
    }

    if (params.isFinal !== undefined) {
      queryBuilder.andWhere(
        OrderListingFilters.isFinalCondition(params.isFinal, params.canceled),
      );
    }

    queryBuilder.orderBy('o.createdAt', 'DESC');

    const page = Math.max(params.page, 1);
    const limit = Math.min(Math.max(params.limit, 1), 100);

    const totalItems = await queryBuilder.getCount();

    const rows = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany<RawOrderListRow>();

    const items = rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      itemsCount: Number(row.itemsCount),
      value: Number.parseFloat(row.value),
      deliveryValue: Number.parseFloat(row.deliveryValue),
      finalValue: Number.parseFloat(row.finalValue),
      statusId: row.statusId,
      statusName: row.statusName,
      statusColor: row.statusColor,
      paymentMethodName: row.paymentMethodName,
      canceledAt: row.canceledAt,
      createdAt: row.createdAt,
    }));

    return PaginationOutputMapper.toOutput(items, {
      totalItems,
      currentPage: page,
      itemCount: items.length,
      itemsPerPage: limit,
      totalPages: Math.ceil(totalItems / limit),
    });
  }

  async findOrderByIdAndEstablishmentId(
    id: Id,
    establishmentId: Id,
  ): Promise<OrderDetail | null> {
    const row = await this.orderRepository
      .createQueryBuilder('o')
      .leftJoin(CustomerSchema, 'customer', 'customer.id = o.customerId')
      .leftJoin(StatusSchema, 'status', 'status.id = o.statusId')
      .leftJoin(
        EstablishmentPaymentMethodsSchema,
        'paymentMethod',
        'paymentMethod.id = o.establishmentPaymentMethodId',
      )
      .leftJoin('o.deliveryCity', 'deliveryCity')
      .leftJoin('deliveryCity.state', 'deliveryState')
      .select('o.id', 'id')
      .addSelect('o.orderNumber', 'orderNumber')
      .addSelect('customer.name', 'customerName')
      .addSelect('customer.email', 'customerEmail')
      .addSelect('customer.phoneNumber', 'customerPhone')
      .addSelect('o.deliveryPostalCode', 'deliveryPostalCode')
      .addSelect('o.deliveryStreet', 'deliveryStreet')
      .addSelect('o.deliveryStreetNumber', 'deliveryStreetNumber')
      .addSelect('o.deliveryComplement', 'deliveryComplement')
      .addSelect('o.deliveryNeighborhood', 'deliveryNeighborhood')
      .addSelect('deliveryCity.name', 'deliveryCityName')
      .addSelect('deliveryState.uf', 'deliveryStateUf')
      .addSelect('o.statusId', 'statusId')
      .addSelect('status.name', 'statusName')
      .addSelect('status.color', 'statusColor')
      .addSelect('status.isFinal', 'statusIsFinal')
      .addSelect('paymentMethod.name', 'paymentMethodName')
      .addSelect('o.value', 'value')
      .addSelect('o.deliveryValue', 'deliveryValue')
      .addSelect('o.finalValue', 'finalValue')
      .addSelect('o.observation', 'observation')
      .addSelect('o.cancelationReason', 'cancelationReason')
      .addSelect('o.canceledAt', 'canceledAt')
      .addSelect('o.createdAt', 'createdAt')
      .where('o.id = :id', { id: id.value })
      .andWhere('o.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .getRawOne<RawOrderDetailRow>();

    if (!row) return null;

    const orderItems = await this.orderItemRepository.find({
      relations: { customFieldAnswers: true },
      where: { orderId: row.id },
      order: { createdAt: 'ASC' },
    });

    return {
      id: row.id,
      orderNumber: row.orderNumber,
      customer: {
        name: row.customerName,
        email: row.customerEmail,
        phone: row.customerPhone,
      },
      deliveryAddress: {
        postalCode: row.deliveryPostalCode,
        street: row.deliveryStreet,
        streetNumber: row.deliveryStreetNumber,
        complement: row.deliveryComplement,
        neighborhood: row.deliveryNeighborhood,
        cityName: row.deliveryCityName,
        stateUf: row.deliveryStateUf,
      },
      items: orderItems.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalValue: item.totalValue,
        customFieldAnswers: (item.customFieldAnswers ?? []).map((answer) => ({
          label: answer.fieldLabel,
          value: answer.answerValue,
        })),
      })),
      status: {
        id: row.statusId,
        name: row.statusName,
        color: row.statusColor,
        isFinal: row.statusIsFinal,
      },
      paymentMethodName: row.paymentMethodName,
      value: Number.parseFloat(row.value),
      deliveryValue: Number.parseFloat(row.deliveryValue),
      finalValue: Number.parseFloat(row.finalValue),
      observation: row.observation,
      cancelationReason: row.cancelationReason,
      canceledAt: row.canceledAt,
      createdAt: row.createdAt,
    };
  }

  async findOrdersByCustomerIdPaginated(
    customerId: Id,
    params: FindCustomerOrdersPaginatedParams,
  ): Promise<FindCustomerOrdersPaginated> {
    const queryBuilder = this.orderRepository
      .createQueryBuilder('o')
      .leftJoin(
        EstablishmentSchema,
        'establishment',
        'establishment.id = o.establishmentId',
      )
      .leftJoin(StatusSchema, 'status', 'status.id = o.statusId')
      .leftJoin(
        EstablishmentPaymentMethodsSchema,
        'paymentMethod',
        'paymentMethod.id = o.establishmentPaymentMethodId',
      )
      .select('o.id', 'id')
      .addSelect('o.orderNumber', 'orderNumber')
      .addSelect('o.establishmentId', 'establishmentId')
      .addSelect('establishment.name', 'establishmentName')
      .addSelect('o.value', 'value')
      .addSelect('o.deliveryValue', 'deliveryValue')
      .addSelect('o.finalValue', 'finalValue')
      .addSelect('o.createdAt', 'createdAt')
      .addSelect('o.deliveryPostalCode', 'deliveryPostalCode')
      .addSelect('o.deliveryStreet', 'deliveryStreet')
      .addSelect('o.deliveryStreetNumber', 'deliveryStreetNumber')
      .addSelect('o.deliveryComplement', 'deliveryComplement')
      .addSelect('o.deliveryNeighborhood', 'deliveryNeighborhood')
      .addSelect('status.name', 'statusName')
      .addSelect('status.color', 'statusColor')
      .addSelect('status.allowCancellation', 'statusAllowCancellation')
      .addSelect('paymentMethod.name', 'paymentMethodName')
      .addSelect('o.canceledAt', 'canceledAt')
      .where('o.customerId = :customerId', { customerId: customerId.value })
      .andWhere(OrderListingFilters.isFinalCondition(params.isFinal));

    queryBuilder.orderBy('o.createdAt', 'DESC');

    const page = Math.max(params.page, 1);
    const limit = Math.min(Math.max(params.limit, 1), 100);

    const totalItems = await queryBuilder.getCount();

    const rows = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany<RawCustomerOrderListRow>();

    const orderIds = rows.map((row) => row.id);

    const allItems = orderIds.length
      ? await this.orderItemRepository.find({
          relations: { customFieldAnswers: true },
          where: { orderId: In(orderIds) },
          order: { createdAt: 'ASC' },
        })
      : [];

    const itemsByOrderId = new Map<string, OrderItemSchema[]>();
    for (const item of allItems) {
      const list = itemsByOrderId.get(item.orderId) ?? [];
      list.push(item);
      itemsByOrderId.set(item.orderId, list);
    }

    const items: CustomerOrderListItem[] = rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      establishmentId: row.establishmentId,
      establishmentName: row.establishmentName,
      createdAt: row.createdAt,
      status: {
        name: row.statusName,
        color: row.statusColor,
        allowCancellation: row.statusAllowCancellation,
      },
      canceledAt: row.canceledAt,
      items: (itemsByOrderId.get(row.id) ?? []).map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalValue: item.totalValue,
        customFieldAnswers: (item.customFieldAnswers ?? []).map((answer) => ({
          label: answer.fieldLabel,
          value: answer.answerValue,
        })),
      })),
      deliveryAddress: {
        postalCode: row.deliveryPostalCode,
        street: row.deliveryStreet,
        streetNumber: row.deliveryStreetNumber,
        complement: row.deliveryComplement,
        neighborhood: row.deliveryNeighborhood,
      },
      paymentMethodName: row.paymentMethodName,
      value: Number.parseFloat(row.value),
      deliveryValue: Number.parseFloat(row.deliveryValue),
      finalValue: Number.parseFloat(row.finalValue),
    }));

    return PaginationOutputMapper.toOutput(items, {
      totalItems,
      currentPage: page,
      itemCount: items.length,
      itemsPerPage: limit,
      totalPages: Math.ceil(totalItems / limit),
    });
  }
}
