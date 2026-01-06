export class RegisterEstablishmentDto {
  readonly postalCode: string;
  readonly neighborhood: string;
  readonly street: string;
  readonly streetNumber: string;
  readonly complement?: string | null;
  readonly responsibleName: string;
  readonly responsibleCpf: string;
  readonly responsiblePhoneNumber: string;
  readonly cnpj: string;
  readonly establishmentName: string;
  readonly establishmentPhoneNumber: string;
  readonly slug: string;
  readonly email: string;
  readonly password: string;
}
