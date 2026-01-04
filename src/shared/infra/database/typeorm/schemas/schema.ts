import { PrimaryGeneratedColumn } from 'typeorm';

export abstract class Schema<T = {}> {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  constructor(props: T) {
    if (props) {
      Object.assign(this, props);
    }
  }

  static from<Props, Instance>(
    this: new (props: Props) => Instance,
    props?: Partial<Props>,
  ): Instance {
    return new this(props as Props);
  }
}
