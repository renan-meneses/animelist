import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { applySessionCookie } from "@/lib/auth";
import {
  readJsonBody,
  validateEmail,
  validateName,
  validatePassword,
  type FieldErrors,
} from "@/lib/validators";
export const runtime = "nodejs";

/** POST /api/auth/register — create an account and start a session. */
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors: FieldErrors = {};
  const name = validateName(body.name, errors);
  const email = validateEmail(body.email, errors);
  const password = validatePassword(body.password, errors);

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Validation failed.", fields: errors }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return NextResponse.json(
      { error: "Validation failed.", fields: { email: "This email is already registered." } },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: passwordHash },
    select: { id: true, email: true, name: true },
  });

  return applySessionCookie(NextResponse.json({ user }, { status: 201 }), user);
}
