import { profiliIm } from "@/lib/lejet";
import { readNotifications } from "@/lib/notifications";

export const dynamic = "force-dynamic";

function noStore() {
  return { "Cache-Control": "no-store" };
}

export async function GET() {
  try {
    const profile = await profiliIm();
    if (!profile) {
      return Response.json({ error: "Hyr në llogari për njoftimet." }, { status: 401, headers: noStore() });
    }

    const notifications = await readNotifications(profile.id);
    return Response.json({ notifications }, { headers: noStore() });
  } catch (error) {
    console.error("Njoftimet nuk mund të lexoheshin.", error);
    return Response.json({ error: "Njoftimet nuk mund të lexohen tani." }, { status: 503, headers: noStore() });
  }
}