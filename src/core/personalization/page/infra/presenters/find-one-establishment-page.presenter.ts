import { Content } from '@/core/personalization/page/application/services/page-content.service';
import { FindOneEstablishmentPageOutput } from '@/core/personalization/page/application/usecases/find-one/find-one.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class FindOneEstablishmentPagePresenter {
  @ApiProperty({ description: 'Page ID' })
  id: string;

  @ApiProperty({ description: 'Page title' })
  title: string;

  @ApiProperty({ description: 'Page menu label. Visible in header links' })
  menuLabel: string;

  @ApiProperty({ description: 'Page order in menu' })
  menuPosition: number;

  @ApiProperty({
    description:
      'Template code of page creation. If it was created from scratch, null',
  })
  templateCode: string | null;

  @ApiProperty({
    description: 'Content of static page',
  })
  content: Content | null;

  constructor(output: FindOneEstablishmentPageOutput) {
    this.id = output.id;
    this.title = output.title;
    this.menuLabel = output.menuLabel;
    this.menuPosition = output.menuPosition;
    this.templateCode = output.templateCode;
    this.content = output.content;
  }
}
