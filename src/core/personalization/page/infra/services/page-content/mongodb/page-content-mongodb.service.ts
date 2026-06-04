import {
  Content,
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
    return await this.pageContentModel.findById(contentId);
  }

  async save(content: Content): Promise<void> {
    await this.pageContentModel.create({ content });
  }

  async validate(content: Content): Promise<void> {}
}
