import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { applySessionCookie } from "@/lib/auth";
import { readJsonBody, validateEmail } from "@/lib/validators";

export const runtime = "nodejs";

/** POST /api/auth/login — verify credentials and start a session. */
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  const email = validateEmail(body.email, errors);
  const password = typeof body.password === "string" ? body.password : "";
  if (!email) errors.email ??= "Enter a valid email address.";
  if (!password) errors.password = "Password is required.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Validation failed.", fields: errors }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, password: true },
  });

  // Same generic message for unknown email and wrong password (no user enumeration).
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const sessionUser = { id: user.id, email: user.email, name: user.name };
  return applySessionCookie(NextResponse.json({ user: sessionUser }), sessionUser);
}
