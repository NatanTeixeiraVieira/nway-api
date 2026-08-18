import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { ProductTypeOrmRepositoryMapper } from '@/core/product-catalog/product/infra/database/typeorm/repositories/product-typeorm-repository.mapper';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, In, Not, Repository } from 'typeorm';

export class ProductTypeOrmRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
    @InjectRepository(ProductImagesSchema)
    private readonly productImagesRepository: Repository<ProductImagesSchema>,
    @InjectRepository(ProductCustomFieldsSchema)
    private readonly productCustomFieldsRepository: Repository<ProductCustomFieldsSchema>,
    @InjectRepository(ProductCustomFieldOptionsSchema)
    private readonly productCustomFieldOptionsRepository: Repository<ProductCustomFieldOptionsSchema>,
  ) {}

  async existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeProductId?: Id,
  ): Promise<boolean> {
    const queryBuilder = this.productRepository
      .createQueryBuilder('p')
      .where('p.name = :name', { name })
      .andWhere('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    if (excludeProductId) {
      queryBuilder.andWhere('p.id != :excludeProductId', {
        excludeProductId: excludeProductId.value,
      });
    }

    return queryBuilder.getExists();
  }

  async findById(id: Id, establishmentId: Id): Promise<Product | null> {
    const productSchema = await this.productRepository.findOne({
      relations: this.getRelations(),
      where: { id: id.value, establishmentId: establishmentId.value },
    });

    if (!productSchema) return null;

    return ProductTypeOrmRepositoryMapper.toEntity(productSchema);
  }

  async create(aggregate: Product): Promise<void> {
    const ids = aggregate.images.map(() => Id.ensure());
    const productSchema = ProductTypeOrmRepositoryMapper.toSchema(
      aggregate,
      ids,
    );

    await this.productRepository.save(productSchema);
  }

  async update(aggregate: Product): Promise<void> {
    aggregate.images.sort((a, b) => a.position - b.position);

    const imagesIds = aggregate.images.map(() => Id.ensure());

    const productSchema = ProductTypeOrmRepositoryMapper.toSchema(
      aggregate,
      imagesIds,
    );

    await this.productImagesRepository.delete({
      product: { id: aggregate.id.value },
    });

    await this.reconcileCustomFields(aggregate);

    await this.productRepository.save(productSchema);
  }

  private async reconcileCustomFields(aggregate: Product): Promise<void> {
    for (const field of aggregate.customFields) {
      const incomingOptionIds = field.options.map((option) => option.id.value);

      if (incomingOptionIds.length) {
        await this.productCustomFieldOptionsRepository.delete({
          customField: { id: field.id.value },
          id: Not(In(incomingOptionIds)),
        });
      } else {
        await this.productCustomFieldOptionsRepository.delete({
          customField: { id: field.id.value },
        });
      }
    }

    const incomingFieldIds = aggregate.customFields.map(
      (field) => field.id.value,
    );

    if (incomingFieldIds.length) {
      await this.productCustomFieldsRepository.delete({
        product: { id: aggregate.id.value },
        id: Not(In(incomingFieldIds)),
      });
    } else {
      await this.productCustomFieldsRepository.delete({
        product: { id: aggregate.id.value },
      });
    }
  }

  async findByIds(ids: Id[], establishmentId: Id): Promise<Product[]> {
    const idsValues = ids.map((id) => id.value);
    const productSchema = await this.productRepository.find({
      relations: this.getRelations(),
      where: { id: In(idsValues), establishmentId: establishmentId.value },
    });

    return ProductTypeOrmRepositoryMapper.toEntityList(productSchema);
  }

  private getRelations(): FindOptionsRelations<ProductSchema> {
    return {
      createdBy: true,
      updatedBy: true,
      images: true,
      customFields: { options: true },
    };
  }
}
