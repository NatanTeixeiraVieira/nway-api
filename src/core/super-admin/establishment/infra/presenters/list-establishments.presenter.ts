import { SuperAdminEstablishmentListItem } from '@/core/super-admin/establishment/application/queries/super-admin-establishment.query';
import { Pagination } from '@/shared/application/outputs/pagination';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class EstablishmentListItemPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  id: string;

  @ApiProperty({ description: 'Establishment name' })
  name: string;

  @ApiProperty({ description: 'Admin contact email', nullable: true })
  email: string | null;

  @ApiProperty({ description: 'CNPJ' })
  cnpj: string;

  @ApiProperty({ description: 'Registration date' })
  createdAt: Date;

  @ApiProperty({ description: 'Whether the establishment is active' })
  active: boolean;

  @ApiProperty({
    description: 'Whether the establishment is currently suspended',
  })
  suspended: boolean;

  @ApiProperty({
    description: 'When the current suspension expires, if suspended',
    nullable: true,
  })
  suspensionExpiresAt: Date | null;

  @ApiProperty({
    description: 'Whether the establishment is permanently deactivated',
  })
  deactivated: boolean;

  @ApiProperty({
    description:
      'Whether reactivation was started but not yet confirmed/paid (still blocked)',
  })
  reactivationPending: boolean;

  constructor(item: SuperAdminEstablishmentListItem) {
    this.id = item.id;
    this.name = item.name;
    this.email = item.email;
    this.cnpj = item.cnpj;
    this.createdAt = item.createdAt;
    this.active = item.active;
    this.suspended = item.suspended;
    this.suspensionExpiresAt = item.suspensionExpiresAt;
    this.deactivated = item.deactivated;
    this.reactivationPending = item.reactivationPending;
  }
}

export class ListEstablishmentsPresenter extends PaginationPresenter<EstablishmentListItemPresenter> {
  constructor(output: Pagination<SuperAdminEstablishmentListItem>) {
    super(output, EstablishmentListItemPresenter);
  }
}
