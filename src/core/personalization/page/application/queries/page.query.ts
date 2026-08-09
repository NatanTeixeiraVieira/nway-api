import { Content } from '@/core/personalization/page/application/services/page-content.service';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindPages = {
  id: string;
  title: string;
  menuLabel: string;
  menuPosition: number;
  isActive: boolean;
  templateCode: string | null;
};

export type FindPage = {
  id: string;
  title: string;
  menuLabel: string;
  menuPosition: number;
  templateCode: string | null;
  content: Content;
};

export type FindPublishedPage = {
  menuLabel: string;
  slug: string;
};

export interface PageQuery {
  findAllPagesByEstablishmentId(
    establishmentId: Id,
  ): Promise<[FindPages[], number]>;
  findOneByIdAndEstablishmentId(
    id: Id,
    establishmentId: Id,
  ): Promise<FindPage | null>;
  findAllPublishedPagesByEstablishmentId(
    establishmentId: Id,
  ): Promise<FindPublishedPage[]>;
  findOnePublishedByEstablishmentIdAndSlug(
    establishmentId: Id,
    slug: string,
  ): Promise<FindPage | null>;
}
