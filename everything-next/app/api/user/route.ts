import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString });
const client = new PrismaClient({ adapter });

export async function GET() {
  return NextResponse.json({
    msg: "server working good",
  });
}
export async function POST(req: NextRequest) {
  const body = await req.json();
  console.log(body );
  try {
    const res = await client.user.create({
      data: {
        username: body.username,
        password: body.password,
      },
      select: {
        username: true,
      },
    });
    return NextResponse.json({
      msg: "user created successfully",
    });
  } catch (e) {
    console.log(e);
    return NextResponse.json(
      {
        msg: "error while creating user",
      },
      {
        status: 411,
      },
    );
  }
}
