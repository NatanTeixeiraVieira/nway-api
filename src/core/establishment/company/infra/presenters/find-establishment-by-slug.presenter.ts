import { FindEstablishmentBySlugOutput } from '@/core/establishment/company/application/usecases/find-by-slug/find-establishment-by-slug.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindEstablishmentBySlugPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  id: string;

  @ApiProperty({ description: 'Establishment name' })
  name: string;

  @ApiProperty({ description: 'Establishment logo image URL' })
  logoImagePath: string | null;

  constructor(output: FindEstablishmentBySlugOutput) {
    this.id = output.id;
    this.name = output.name;
    this.logoImagePath = output.logoImagePath;
  }
}
