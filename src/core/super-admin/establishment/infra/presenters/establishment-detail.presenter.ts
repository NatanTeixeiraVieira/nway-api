import { SuperAdminEstablishmentDetail } from '@/core/super-admin/establishment/application/queries/super-admin-establishment.query';
import { ApiProperty } from '@nestjs/swagger';

export class EstablishmentDetailPresenter {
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

  @ApiProperty({ description: 'Total registered products' })
  productsCount: number;

  @ApiProperty({ description: 'Total orders placed' })
  ordersCount: number;

  constructor(output: SuperAdminEstablishmentDetail) {
    this.id = output.id;
    this.name = output.name;
    this.email = output.email;
    this.cnpj = output.cnpj;
    this.createdAt = output.createdAt;
    this.active = output.active;
    this.suspended = output.suspended;
    this.suspensionExpiresAt = output.suspensionExpiresAt;
    this.deactivated = output.deactivated;
    this.reactivationPending = output.reactivationPending;
    this.productsCount = output.productsCount;
    this.ordersCount = output.ordersCount;
  }
}
