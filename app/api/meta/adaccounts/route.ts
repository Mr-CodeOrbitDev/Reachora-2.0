import { NextRequest, NextResponse } from "next/server";
import { graph } from "@/lib/meta";
export async function GET(req: NextRequest) {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  try { return NextResponse.json(await graph("/me/adaccounts", token, { params: { fields: "id,name,account_status,currency,amount_spent,balance", limit: "50" } })); }
  catch (e: any) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
