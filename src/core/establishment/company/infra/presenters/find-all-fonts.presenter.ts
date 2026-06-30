import { FindAllFonts } from '@/core/establishment/company/application/queries/establishment.query';
import { FindAllFontsOutput } from '@/core/establishment/company/application/usecases/find-all-fonts/find-all-fonts.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class FontsPresenter {
  @ApiProperty({ description: 'State ID' })
  id: string;

  @ApiProperty({ description: 'State name' })
  name: string;

  constructor(item: FindAllFonts) {
    this.id = item.id;
    this.name = item.name;
  }
}

export class FindAllFontsPresenter extends FindAllPresenter<FontsPresenter> {
  constructor(output: FindAllFontsOutput) {
    const items: FontsPresenter[] = output.items.map(
      (item) => new FontsPresenter(item),
    );

    super(items, output.meta);
  }
}
