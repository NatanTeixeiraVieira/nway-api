import { Id } from '@/shared/domain/vos/id.vo';

export type Content = Record<string, unknown>;

export interface PageContentService {
  findByContentId(contentId: Id): Promise<Content | null>;
  save(id: Id, content: Content): Promise<void>;
  validate(content: Content): Promise<void>;
}
