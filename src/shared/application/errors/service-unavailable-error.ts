export class ServiceUnavailableError extends Error {
  constructor(readonly message: string) {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}
