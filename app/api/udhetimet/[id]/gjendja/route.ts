import { profiliIm } from "@/lib/lejet";
import { acceptRequest, createRequest, readLiveState } from "@/lib/requests";
import { getTrip } from "@/lib/trips";

export const dynamic = "force-dynamic";

function noStore() {
  return { "Cache-Control": "no-store" };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const profile = await profiliIm();
    if (!profile) {
      return Response.json({ error: "Hyr në llogari për të parë gjendjen." }, { status: 401, headers: noStore() });
    }
    const { id } = await params;
    const trip = await getTrip(id);
    if (!trip) {
      return Response.json({ error: "Udhëtimi nuk u gjet." }, { status: 404, headers: noStore() });
    }
    const state = await readLiveState(id, profile.id);
    return Response.json({ state }, { headers: noStore() });
  } catch (error) {
    console.error("Gjendja e udhëtimit nuk mund të lexohej.", error);
    return Response.json({ error: "Gjendja nuk mund të lexohet tani." }, { status: 503, headers: noStore() });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const profile = await profiliIm();
    if (!profile) {
      return Response.json({ error: "Hyr në llogari për këtë veprim." }, { status: 401, headers: noStore() });
    }
    const { id } = await params;
    const trip = await getTrip(id);
    if (!trip) {
      return Response.json({ error: "Udhëtimi nuk u gjet." }, { status: 404, headers: noStore() });
    }

    const body = await request.json().catch(() => null) as { action?: string } | null;
    if (body?.action === "kerkese") {
      if (profile.roli === "shofer") {
        return Response.json({ error: "Vetëm udhëtari mund të dërgojë kërkesë." }, { status: 403, headers: noStore() });
      }
      const state = await createRequest(id, profile.id);
      return Response.json({ state }, { headers: noStore() });
    }

    if (body?.action === "prano") {
      if (profile.roli !== "shofer" || trip.shofer_id !== profile.id) {
        return Response.json({ error: "Vetëm shoferi pronar mund të pranojë kërkesën." }, { status: 403, headers: noStore() });
      }
      const accepted = await acceptRequest(id, profile.id);
      if (!accepted) {
        return Response.json(
          { error: "Kërkesa nuk është në pritje ose nuk ka vende të lira." },
          { status: 409, headers: noStore() },
        );
      }
      const state = await readLiveState(id, profile.id);
      return Response.json({ state }, { headers: noStore() });
    }

    return Response.json({ error: "Veprimi nuk është i vlefshëm." }, { status: 400, headers: noStore() });
  } catch (error) {
    console.error("Veprimi i gjendjes së udhëtimit dështoi.", error);
    return Response.json({ error: "Veprimi nuk mund të kryhet tani." }, { status: 503, headers: noStore() });
  }
}
