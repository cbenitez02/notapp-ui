export enum ErrorCodes {
  EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  ACCOUNT_DESACTIVATED = 'ACCOUNT_DESACTIVATED',
  FORBIDDEN = 403,
  UNAUTHORIZED = 401,
  NOT_FOUND = 404,
  BAD_REQUEST = 400,
  SERVER_ERROR = 500,
}

export interface ErrorResponse {
  error: string;
  message: string;
  errorCode: string;
}
