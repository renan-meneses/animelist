export interface FieldErrors {
  [field: string]: string;
}

export interface AuthBody {
  name?: unknown;
  email?: unknown;
  password?: unknown;
}

export async function readJsonBody<T = AuthBody>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateName(value: unknown, errors: FieldErrors): string {
  const name = asString(value);
  if (name.length < 2 || name.length > 40) {
    errors.name = "Name must be between 2 and 40 characters.";
  }
  return name;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value: unknown, errors: FieldErrors): string {
  const email = asString(value).toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Enter a valid email address.";
  }
  return email;
}

export function validatePassword(value: unknown, errors: FieldErrors): string {
  const password = typeof value === "string" ? value : "";
  if (password.length < 8 || password.length > 72) {
    errors.password = "Password must be between 8 and 72 characters.";
  }
  return password;
}
