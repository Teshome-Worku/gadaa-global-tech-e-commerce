import "server-only";

export class AdminOperationError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = "AdminOperationError";
    this.statusCode = statusCode;
    this.code = code;
  }
}
