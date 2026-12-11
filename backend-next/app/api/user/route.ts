import { NextRequest } from "next/server";

export function GET() {
  return Response.json({
    name: "soraj",
    email: "soraj@gmail.com  ",
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  console.log(body);

  return Response.json({
    msg: "you are logged in",
  });
}
