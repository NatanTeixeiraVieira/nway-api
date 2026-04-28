import {
  Page,
  PageAudit,
  PageProps,
} from '@/core/personalization/page/domain/entities/page.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type PageOutput = PageProps & EntityProps<PageAudit>;

export class PageOutputMapper extends OutputMapper<Page, PageOutput> {}
