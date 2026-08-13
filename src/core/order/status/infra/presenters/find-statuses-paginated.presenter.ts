import { FindStatusesPaginated } from '@/core/order/status/application/queries/status.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class StatusesPresenter {
  @ApiProperty({ description: 'Status ID' })
  id: string;

  @ApiProperty({ description: 'Status name' })
  name: string;

  @ApiProperty({ description: 'Status description' })
  description: string;

  @ApiProperty({ description: 'Status color in hexadecimal' })
  color: string;

  @ApiProperty({ description: 'Should allow order cancelation in this status' })
  allowCancellation: boolean;

  @ApiProperty({
    description:
      'Whether this status is system-protected and cannot be deleted or renamed',
  })
  isSystem: boolean;

  @ApiProperty({
    description:
      'Whether this status represents the delivered/final state and cannot be deleted or renamed',
  })
  isFinal: boolean;

  constructor(output: FindStatusesPaginated['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.color = output.color;
    this.allowCancellation = output.allowCancellation;
    this.isSystem = output.isSystem;
    this.isFinal = output.isFinal;
  }
}

export class FindStatusesPaginatedPresenter extends PaginationPresenter<StatusesPresenter> {
  constructor(output: FindStatusesPaginated) {
    super(output, StatusesPresenter);
  }
}
