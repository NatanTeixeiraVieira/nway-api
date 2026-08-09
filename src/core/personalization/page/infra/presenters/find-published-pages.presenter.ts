import { FindPublishedPagesOutput } from '@/core/personalization/page/application/usecases/find-published-pages/find-published-pages.usecase';
import { ApiProperty } from '@nestjs/swagger';

class PublishedPagePresenter {
  @ApiProperty({ description: 'Page menu label. Visible in header links' })
  menuLabel: string;

  @ApiProperty({ description: 'Page path in url' })
  slug: string;

  constructor(output: FindPublishedPagesOutput[number]) {
    this.menuLabel = output.menuLabel;
    this.slug = output.slug;
  }
}

export class FindPublishedPagesPresenter {
  items: PublishedPagePresenter[];

  constructor(output: FindPublishedPagesOutput) {
    this.items = output.map((item) => new PublishedPagePresenter(item));
  }
}
