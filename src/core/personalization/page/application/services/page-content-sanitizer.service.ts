import { Content } from '@/core/personalization/page/application/services/page-content.service';

export interface PageContentSanitizer {
  sanitize(content: Content): Content;
}
