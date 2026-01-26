import { PlanQuery } from '@/shared/application/queries/plan.query';
import { Plan } from '@/shared/domain/entities/plan.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanSchema } from '../schemas/plan.schema';

export class PlanTypeOrmQuery implements PlanQuery {
  constructor(
    @InjectRepository(PlanSchema)
    private readonly planQuery: Repository<PlanSchema>,
  ) {}

  async findFirst(): Promise<Plan> {
    const [plan] = await this.planQuery.find();

    return new Plan({
      id: plan.id,
      name: plan.name,
      // externalId: plan.externalId,
      price: plan.price,
    });
  }

  async findPrice(): Promise<number> {
    const [{ price }] = await this.planQuery.find({ select: ['price'] });

    return price;
  }
}
