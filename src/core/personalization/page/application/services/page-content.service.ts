import { Id } from '@/shared/domain/vos/id.vo';

export type Content = Record<string, unknown>;

export type PageContentMainInfos = {
  name: string | null;
  title: string | null;
};

export interface PageContentService {
  findByContentId(contentId: Id): Promise<Content | null>;
  save(id: Id, content: Content): Promise<void>;
  update(id: Id, content: Content): Promise<void>;
  validate(content: Content): Promise<void>;
  findMainInfos(content: Content): PageContentMainInfos;
}
