import { profiliIm } from "@/lib/lejet";
import { markNotificationRead } from "@/lib/notifications";

export const dynamic = "force-dynamic";

function noStore() {
  return { "Cache-Control": "no-store" };
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const profile = await profiliIm();
    if (!profile) {
      return Response.json({ error: "Hyr në llogari për njoftimet." }, { status: 401, headers: noStore() });
    }

    const { id } = await params;
    const notification = await markNotificationRead(id, profile.id);
    if (!notification) {
      return Response.json({ error: "Njoftimi nuk u gjet ose nuk të përket." }, { status: 404, headers: noStore() });
    }

    return Response.json({ notification }, { headers: noStore() });
  } catch (error) {
    console.error("Njoftimi nuk mund të shënohej si i lexuar.", error);
    return Response.json({ error: "Njoftimi nuk mund të shënohet si i lexuar." }, { status: 503, headers: noStore() });
  }
}