export type TmdbErrorKind =
  | "unauthorized"
  | "not_found"
  | "rate_limited"
  | "upstream"
  | "network"
  | "timeout"
  | "invalid_response";

export class TmdbError extends Error {
  readonly kind: TmdbErrorKind;
  readonly status?: number;

  constructor(kind: TmdbErrorKind, message: string, status?: number) {
    super(message);
    this.name = "TmdbError";
    this.kind = kind;
    this.status = status;
  }
}

export function errorKindFromStatus(status: number): TmdbErrorKind {
  if (status === 401 || status === 403) return "unauthorized";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  return "upstream";
}

const TRANSIENT_KINDS: ReadonlySet<TmdbErrorKind> = new Set([
  "network",
  "timeout",
  "rate_limited",
  "upstream",
]);

/** Failures that may succeed on a second try; the rest never will. */
export function isTransientTmdbError(error: unknown): boolean {
  return error instanceof TmdbError && TRANSIENT_KINDS.has(error.kind);
}
