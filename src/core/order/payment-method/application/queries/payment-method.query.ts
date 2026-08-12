import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type PaymentMethodDefault = {
  id: string;
  name: string;
  code: string;
};

export type FindCustomPaymentMethodsByEstablishmentIdDefault =
  PaymentMethodDefault & {
    active?: boolean;
    establishmentPaymentMethodId: string | null;
  };

export type FindPaymentMethodsPaginated = Pagination<{
  id: string;
  name: string;
  active: boolean;
}>;

export type ActiveEstablishmentPaymentMethod = {
  id: string;
  name: string;
  code: string | null;
};

export interface PaymentMethodQuery {
  findPaymentMethodDefaultById(id: Id): Promise<PaymentMethodDefault | null>;

  paymentMethodDefaulExistsByIdAndEstablishmentId(
    id: Id,
    establishmentId: Id,
  ): Promise<boolean>;

  findCustomPaymentMethodsByEstablishmentIdPaginated(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindPaymentMethodsPaginated>;

  findCustomPaymentMethodsByEstablishmentIdDefault(
    establishmentId: Id,
  ): Promise<[FindCustomPaymentMethodsByEstablishmentIdDefault[], number]>;

  findActiveByEstablishmentId(
    establishmentId: Id,
  ): Promise<ActiveEstablishmentPaymentMethod[]>;
}
