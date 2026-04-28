export type Content = Record<string, unknown>;

export interface PageContentService {
  save(content: Content): Promise<void>;
  validate(content: Content): Promise<void>;
}
