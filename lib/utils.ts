export function cn(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    const cause =
      "cause" in error && error.cause instanceof Error && error.cause.message
        ? error.cause.message
        : null;

    return cause && cause !== error.message
      ? `${error.message}\nCaused by: ${cause}`
      : error.message;
  }

  return "Something went wrong. Please try again.";
}

export function slugToTitle(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
