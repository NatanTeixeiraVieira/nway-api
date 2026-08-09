import { FindEstablishmentBySlugOutput } from '@/core/establishment/company/application/usecases/find-by-slug/find-establishment-by-slug.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindEstablishmentBySlugPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  id: string;

  @ApiProperty({ description: 'Establishment name' })
  name: string;

  @ApiProperty({ description: 'Establishment logo image URL' })
  logoImagePath: string | null;

  @ApiProperty({ description: 'Whether the establishment is open right now' })
  isOpenNow: boolean;

  @ApiProperty({
    description:
      'Whether the next boundary is an opening or a closing time, null when there are no opening hours configured',
    examples: ['opens', 'closes', null],
  })
  nextBoundaryType: 'opens' | 'closes' | null;

  @ApiProperty({
    description: "Next opening/closing time in 'HH:mm' format",
  })
  nextBoundaryTime: string | null;

  constructor(output: FindEstablishmentBySlugOutput) {
    this.id = output.id;
    this.name = output.name;
    this.logoImagePath = output.logoImagePath;
    this.isOpenNow = output.isOpenNow;
    this.nextBoundaryType = output.nextBoundaryType;
    this.nextBoundaryTime = output.nextBoundaryTime;
  }
}
