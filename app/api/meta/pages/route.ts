import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token }) => graph("/me/accounts", token, { params: { fields: "id,name", limit: "50" } }));
