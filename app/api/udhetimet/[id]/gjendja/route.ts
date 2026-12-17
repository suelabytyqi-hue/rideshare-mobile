import { profiliIm } from "@/lib/lejet";
import { acceptRequest, createRequest, readLiveState } from "@/lib/requests";
import { getTrip } from "@/lib/trips";
import { evaluateRequestAcceptance } from "@/lib/requestAcceptance.mjs";

export const dynamic = "force-dynamic";

function noStore() {
  return { "Cache-Control": "no-store" };
}

const requestIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

    const body: unknown = await request.json().catch(() => null);
    if (!isRecord(body)) {
      return Response.json({ error: "Trupi i kërkesës nuk është i vlefshëm." }, { status: 400, headers: noStore() });
    }

    if (body?.action === "kerkese") {
      if (profile.roli === "shofer") {
        return Response.json({ error: "Vetëm udhëtari mund të dërgojë kërkesë." }, { status: 403, headers: noStore() });
      }
      const state = await createRequest(id, profile.id);
      return Response.json({ state }, { headers: noStore() });
    }

    if (body?.action === "prano") {
      if (typeof body.requestId !== "string" || !requestIdPattern.test(body.requestId)) {
        return Response.json({ error: "ID-ja e kërkesës nuk është e vlefshme." }, { status: 400, headers: noStore() });
      }
      const decision = evaluateRequestAcceptance({
        tripOwnerId: trip.shofer_id,
        actorId: profile.roli === "shofer" ? profile.id : null,
        availableSeats: trip.vende,
        requestStatus: "nepritje",
      });
      if (decision.status === 403) {
        return Response.json({ error: "Vetëm shoferi pronar mund të pranojë kërkesën." }, { status: 403, headers: noStore() });
      }
      if (decision.status === 409) {
        return Response.json(
          { error: "Nuk ka vende të lira për këtë udhëtim." },
          { status: 409, headers: noStore() },
        );
      }
      const accepted = await acceptRequest(id, body.requestId, profile.id);
      if (!accepted) {
        return Response.json(
          { error: "Kërkesa nuk është më në pritje ose nuk ka vende të lira." },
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
