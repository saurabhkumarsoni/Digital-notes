export default class ServiceError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly responseBody: Record<string, string> = { message },
  ) {
    super(message);
    this.name = "ServiceError";
  }
}
