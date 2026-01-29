export type FindAllStates = {
  id: string;
  name: string;
  uf: string;
};

export interface StateQuery {
  findAll(): Promise<[FindAllStates[], number]>;
}
