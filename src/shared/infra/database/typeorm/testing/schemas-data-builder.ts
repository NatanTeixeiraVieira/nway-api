import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { faker } from '@faker-js/faker';

export function StateSchemaDataBuilder(
  props?: Partial<StateSchema>,
): StateSchema {
  return new StateSchema({
    id: props?.id ?? faker.string.uuid(),
    uf: props?.uf ?? faker.location.state({ abbreviated: true }).slice(0, 2),
    name:
      props?.name ?? faker.location.state({ abbreviated: false }).slice(0, 20),

    cities: props?.cities ?? [],
  });
}

export function CitySchemaDataBuilder(props?: Partial<CitySchema>): CitySchema {
  return new CitySchema({
    id: props?.id ?? faker.string.uuid(),

    name: props?.name ?? faker.location.city().slice(0, 40),

    state: props?.state ?? new StateSchema(StateSchemaDataBuilder()),
  });
}

export function PlanSchemaDataBuilder(props?: Partial<PlanSchema>): PlanSchema {
  return new PlanSchema({
    id: props?.id ?? faker.string.uuid(),

    name: props?.name ?? faker.commerce.productName().slice(0, 20),

    description:
      props?.description ?? faker.commerce.productDescription().slice(0, 255),

    price:
      props?.price ??
      Number(faker.commerce.price({ min: 10, max: 500, dec: 2 })),

    // externalId: props?.externalId ?? faker.string.uuid(),
  });
}
