import { connection } from "next/server";
import { NextResponse } from "next/server";

export async function GET() {
  await connection();
  return NextResponse.json(
    {
      ok: true,
      service: "semunicent",
      time: new Date().toISOString(),
      env: {
        supabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
        supabaseKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
