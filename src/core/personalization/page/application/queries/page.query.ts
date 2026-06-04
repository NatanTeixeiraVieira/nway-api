import { Id } from '@/shared/domain/vos/id.vo';

export type FindPages = {
  id: string;
  title: string;
  menuLabel: string;
  menuPosition: number;
  templateCode: string | null;
};

export interface PageQuery {
  findAllPagesByEstablishmentId(
    establishmentId: Id,
  ): Promise<[FindPages[], number]>;
}
