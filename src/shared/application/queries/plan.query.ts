import { Plan } from '@/shared/domain/entities/plan.entity';

export interface PlanQuery {
  findFirst(): Promise<Plan>;
  findPrice(): Promise<number>;
}
