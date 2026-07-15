import { FindEstablishmentSettingsOutput } from '@/core/establishment/company/application/usecases/find-establishment-settings/find-establishment-settings.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindEstablishmentSettingsPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  id: string;

  @ApiProperty({ description: 'Establishment name' })
  name: string;

  @ApiProperty({ description: 'Establishment description' })
  description: string | null;

  @ApiProperty({ description: 'Establishment SLUG' })
  slug: string;

  constructor(output: FindEstablishmentSettingsOutput) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.slug = output.slug;
  }
}
