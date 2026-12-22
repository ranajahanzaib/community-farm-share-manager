import { access } from "../../../lib/access";
export async function GET() {
  const m = await access();
  return Response.json(m ? { name: m.user.name, role: m.role } : null);
}
