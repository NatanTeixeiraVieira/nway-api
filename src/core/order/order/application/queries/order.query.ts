import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type OrderListItem = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string | null;
  itemsCount: number;
  value: number;
  deliveryValue: number;
  finalValue: number;
  statusId: string;
  statusName: string;
  statusColor: string;
  paymentMethodName: string;
  canceledAt: Date | null;
  createdAt: Date;
};

export type FindOrdersPaginated = Pagination<OrderListItem>;

export type FindOrdersPaginatedParams = PaginationParams & {
  search?: string;
  statusId?: string;
  isFinal?: boolean;
  canceled?: boolean;
};

export type OrderDetailItemCustomFieldAnswer = {
  label: string;
  value: string;
};

export type OrderDetailItem = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  customFieldAnswers: OrderDetailItemCustomFieldAnswer[];
};

export type OrderDetail = {
  id: string;
  orderNumber: number;
  customer: {
    name: string;
    email: string;
    phone: string | null;
  };
  deliveryAddress: {
    postalCode: string;
    street: string;
    streetNumber: string | null;
    complement: string | null;
    neighborhood: string | null;
    cityName: string | null;
    stateUf: string | null;
  } | null;
  items: OrderDetailItem[];
  status: {
    id: string;
    name: string;
    color: string;
    isFinal: boolean;
  };
  paymentMethodName: string;
  value: number;
  deliveryValue: number;
  finalValue: number;
  observation: string | null;
  cancelationReason: string | null;
  canceledAt: Date | null;
  createdAt: Date;
};

export type CustomerOrderListItem = {
  id: string;
  orderNumber: number;
  establishmentId: string;
  establishmentName: string;
  createdAt: Date;
  status: {
    name: string;
    color: string;
    allowCancellation: boolean;
  };
  canceledAt: Date | null;
  items: OrderDetailItem[];
  deliveryAddress: {
    postalCode: string;
    street: string;
    streetNumber: string | null;
    complement: string | null;
    neighborhood: string | null;
  };
  paymentMethodName: string;
  value: number;
  deliveryValue: number;
  finalValue: number;
};

export type FindCustomerOrdersPaginated = Pagination<CustomerOrderListItem>;

export type FindCustomerOrdersPaginatedParams = PaginationParams & {
  isFinal: boolean;
};

export interface OrderQuery {
  findOrdersByEstablishmentIdPaginated(
    establishmentId: Id,
    params: FindOrdersPaginatedParams,
  ): Promise<FindOrdersPaginated>;

  findOrderByIdAndEstablishmentId(
    id: Id,
    establishmentId: Id,
  ): Promise<OrderDetail | null>;

  findOrdersByCustomerIdPaginated(
    customerId: Id,
    params: FindCustomerOrdersPaginatedParams,
  ): Promise<FindCustomerOrdersPaginated>;
}
