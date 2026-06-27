import {
  Content,
  PageContentMainInfos,
  PageContentService,
} from '@/core/personalization/page/application/services/page-content.service';
import {
  PageContent,
  PageContentDocument,
} from '@/core/personalization/page/infra/services/page-content/mongodb/page-content.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

export class PageContentMongodbService implements PageContentService {
  constructor(
    @InjectModel(PageContent.name)
    private pageContentModel: Model<PageContentDocument>,
  ) {}

  async findByContentId(contentId: Id): Promise<Content | null> {
    const json = await this.pageContentModel.findById(contentId.value);

    return json?.content ?? null;
  }

  async save(id: Id, content: Content): Promise<void> {
    await this.pageContentModel.create({ content, _id: id.value });
  }

  async update(id: Id, content: Content): Promise<void> {
    await this.pageContentModel.updateOne({ _id: id.value }, { content });
  }

  findMainInfos(content: Content): PageContentMainInfos {
    return {
      name: content?.pages?.[0]?.name ?? null,
      title: content?.pages?.[0]?.settings?.title ?? null,
    };
  }

  async validate(content: Content): Promise<void> {}
}
