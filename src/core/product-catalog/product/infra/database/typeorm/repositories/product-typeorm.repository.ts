import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { ProductTypeOrmRepositoryMapper } from '@/core/product-catalog/product/infra/database/typeorm/repositories/product-typeorm-repository.mapper';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, In, Repository } from 'typeorm';

export class ProductTypeOrmRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
    @InjectRepository(CategoryProductsSchema)
    private readonly productImagesRepository: Repository<CategoryProductsSchema>,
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

    const imagesSchema = await this.productImagesRepository.find({
      where: { product: { id: aggregate.id.value } },
      order: { position: 'ASC' },
    });
    const imagesIds = imagesSchema.map(({ id }) => Id.ensure(id));

    const productSchema = ProductTypeOrmRepositoryMapper.toSchema(
      aggregate,
      imagesIds,
    );

    await this.productRepository.save(productSchema);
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
    };
  }
}
