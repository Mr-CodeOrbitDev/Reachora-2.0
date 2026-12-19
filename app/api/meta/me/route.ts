import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token }) => graph("/me", token, { params: { fields: "id,name,email" } }));
