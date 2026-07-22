import { Id } from '@/shared/domain/vos/id.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

export const WeekdaysMapper = {
  '1f2f5b61-2cf7-4473-aab5-2db96d0f8a87': {
    id: Id.ensure('1f2f5b61-2cf7-4473-aab5-2db96d0f8a87'),
    name: 'Segunda-feira',
    shortName: 'seg',
  },
  'd7c95973-22dd-4b68-8c85-4c0c72d48a4d': {
    id: Id.ensure('d7c95973-22dd-4b68-8c85-4c0c72d48a4d'),
    name: 'Terça-feira',
    shortName: 'ter',
  },
  '6a4a28bc-cdd2-4f8b-a95d-8f56d5c1e4d2': {
    id: Id.ensure('6a4a28bc-cdd2-4f8b-a95d-8f56d5c1e4d2'),
    name: 'Quarta-feira',
    shortName: 'qua',
  },
  '9d3b8df5-14a7-4a8b-a8f8-6a5ef5d32d9f': {
    id: Id.ensure('9d3b8df5-14a7-4a8b-a8f8-6a5ef5d32d9f'),
    name: 'Quinta-feira',
    shortName: 'qui',
  },
  '4cb2d7d4-95d9-470d-a35d-4d2e6df8b5d1': {
    id: Id.ensure('4cb2d7d4-95d9-470d-a35d-4d2e6df8b5d1'),
    name: 'Sexta-feira',
    shortName: 'sex',
  },
  'b95e4e88-8f5d-46db-a6b7-2fd9ef9f4c5f': {
    id: Id.ensure('b95e4e88-8f5d-46db-a6b7-2fd9ef9f4c5f'),
    name: 'Sábado',
    shortName: 'sab',
  },
  'f8c6d8c9-6d35-46d7-9c5e-0e3e56d3b2a1': {
    id: Id.ensure('f8c6d8c9-6d35-46d7-9c5e-0e3e56d3b2a1'),
    name: 'Domingo',
    shortName: 'dom',
  },
} as const;

export type WeekdayDefinition =
  (typeof WeekdaysMapper)[keyof typeof WeekdaysMapper];

export type WeekdayProps = {
  id: string;
  name: string;
  shortName: string;
};

export class Weekday extends ValueObject {
  readonly id: Id;
  readonly name: string;
  readonly shortName: string;

  constructor(props: WeekdayProps) {
    super();
    Object.assign(this, props);
  }
}
