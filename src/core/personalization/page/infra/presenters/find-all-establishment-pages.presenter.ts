import { EditLockEditorPresenter } from '@/core/establishment/edit-lock/infra/presenters/edit-lock.presenter';
import { FindAllEstablishmentPagesOutput } from '@/core/personalization/page/application/usecases/find-all/find-all-pages-by-establishment.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class PagePresenter {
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
    description: 'Page path in url',
  })
  slug: string;

  @ApiProperty({
    description: 'Page is active',
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Collaborator currently editing the page, if any',
    type: EditLockEditorPresenter,
    nullable: true,
  })
  editingBy: EditLockEditorPresenter | null;

  constructor(output: FindAllEstablishmentPagesOutput['items'][number]) {
    this.id = output.id;
    this.title = output.title;
    this.menuLabel = output.menuLabel;
    this.menuPosition = output.menuPosition;
    this.templateCode = output.templateCode;
    this.slug = output.slug;
    this.isActive = output.isActive;
    this.editingBy = output.editingBy
      ? new EditLockEditorPresenter(output.editingBy)
      : null;
  }
}

export class FindEstablishmentPagesPresenter extends FindAllPresenter<PagePresenter> {
  constructor(output: FindAllEstablishmentPagesOutput) {
    const items: PagePresenter[] = output.items.map(
      (item) => new PagePresenter(item),
    );

    super(items, output.meta);
  }
}
