export type ServiceErrorCode = 'not_found' | 'invalid' | 'network';

export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
  }
}

export const isServiceError = (e: unknown): e is ServiceError => e instanceof ServiceError;
