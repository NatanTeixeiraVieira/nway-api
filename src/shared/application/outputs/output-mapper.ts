import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';

export abstract class OutputMapper<
  E extends AggregateRoot<BaseProps, Audit>,
  Output extends object,
> {
  toOutput(entity: E): Output {
    return entity.toJSON() as Output;
  }
}
