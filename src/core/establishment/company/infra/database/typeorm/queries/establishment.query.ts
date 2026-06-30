import {
  EstablishmentQuery,
  FindAllFonts,
  FindFontById,
} from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class EstablishmentTypeOrmQuery implements EstablishmentQuery {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establEstablishmentQuery: Repository<EstablishmentSchema>,
    @InjectRepository(FontSchema)
    private readonly fontQuery: Repository<FontSchema>,
  ) {}

  async cnpjExists(cnpj: string): Promise<boolean> {
    return await this.establEstablishmentQuery.existsBy({ cnpj, active: true });
  }

  async slugExists(slug: string): Promise<boolean> {
    return await this.establEstablishmentQuery.existsBy({ slug, active: true });
  }

  async findFontById(fontId: Id): Promise<FindFontById | null> {
    const font = await this.fontQuery.findOne({
      select: ['id', 'name'],
      where: { id: fontId.value },
    });

    if (!font) return null;

    return { id: font.id, name: font.name };
  }

  async findAllFonts(): Promise<[FindAllFonts[], number]> {
    const [fonts, total] = await this.fontQuery.findAndCount({
      select: ['id', 'name'],
    });

    return [fonts, total];
  }
}
