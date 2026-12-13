/**
 * Normalised API error.
 *
 * Every failed request — HTTP or mock — throws this, so calling code can branch
 * on `code` and surface `fieldErrors` next to the matching form input instead of
 * parsing error strings.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status = 0,
    code = "api_error",
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }

  /** True when the session token expired or was rejected. */
  get isUnauthorized() {
    return this.status === 401 || this.code === "unauthorized";
  }

  get isNotFound() {
    return this.status === 404;
  }

  /** Human-readable message with a safe fallback for unknown failures. */
  get displayMessage() {
    return this.message || "Something went wrong. Please try again.";
  }
}

export default ApiError;
