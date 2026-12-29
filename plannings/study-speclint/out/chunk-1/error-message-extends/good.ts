export class CustomError extends Error {
  constructor() {
    super('My custom error');
    this.name = 'CustomError';
  }
}
