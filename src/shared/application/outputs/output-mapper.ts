import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { RootEntity } from '@/shared/domain/entities/root-entity';

export abstract class OutputMapper<
  E extends RootEntity<BaseProps, Audit>,
  Output extends object,
> {
  toOutput(entity: E): Output {
    return entity.toJSON() as Output;
  }
}
