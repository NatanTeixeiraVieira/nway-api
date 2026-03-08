export class InvalidProductImageError extends Error {
  constructor(readonly message: string) {
    super(message);
    this.name = 'InvalidImageTypeError';
  }
}
