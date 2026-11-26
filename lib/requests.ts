import "server-only";

import { getSql } from "./trips";

export type RequestStatus = "nepritje" | "pranuar";

export type LiveState = {
  tripId: string;
  requestId: string | null;
  availableSeats: number;
  status: RequestStatus | null;
  isOwner: boolean;
  travelerName: string | null;
};

export async function readLiveState(tripId: string, profileId: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT
      u.id AS trip_id,
      u.vende AS available_seats,
      u.shofer_id AS owner_id,
      k.id AS request_id,
      k.status AS request_status,
      p.emri AS traveler_name
    FROM udhetimet u
    LEFT JOIN kerkesa_vendesh k
      ON k.udhetim_id = u.id
      AND k.udhetari_id = ${profileId}
    LEFT JOIN profilet p
      ON p.github_id = k.udhetari_id
    WHERE u.id = ${tripId}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) return null;

  if (row.owner_id === profileId) {
    const ownerRows = await sql`
      SELECT k.id AS request_id, k.status, p.emri AS traveler_name
      FROM kerkesa_vendesh k
      LEFT JOIN profilet p ON p.github_id = k.udhetari_id
      WHERE k.udhetim_id = ${tripId}
      ORDER BY k.perditesuar_me DESC
      LIMIT 1
    `;
    const ownerRequest = ownerRows[0];
    return {
      tripId,
      requestId: (ownerRequest?.request_id as string | undefined) ?? null,
      availableSeats: Number(row.available_seats),
      status: (ownerRequest?.status as RequestStatus | undefined) ?? null,
      isOwner: true,
      travelerName: (ownerRequest?.traveler_name as string | undefined) ?? null,
    } satisfies LiveState;
  }

  return {
    tripId,
    requestId: (row.request_id as string | undefined) ?? null,
    availableSeats: Number(row.available_seats),
    status: (row.request_status as RequestStatus | undefined) ?? null,
    isOwner: false,
    travelerName: null,
  } satisfies LiveState;
}

export async function createRequest(tripId: string, travelerId: string) {
  const sql = getSql();
  await sql`
    INSERT INTO kerkesa_vendesh (udhetim_id, udhetari_id, status)
    VALUES (${tripId}, ${travelerId}, 'nepritje')
    ON CONFLICT (udhetim_id, udhetari_id) DO NOTHING
  `;
  return readLiveState(tripId, travelerId);
}

export async function acceptRequest(tripId: string, ownerId: string) {
  const sql = getSql();
  const updatedTrips = await sql`
    WITH accepted AS (
      UPDATE kerkesa_vendesh k
      SET status = 'pranuar', perditesuar_me = NOW()
      WHERE k.udhetim_id = ${tripId}
        AND k.status = 'nepritje'
        AND EXISTS (
          SELECT 1
          FROM udhetimet u
          WHERE u.id = k.udhetim_id
            AND u.shofer_id = ${ownerId}
            AND u.vende > 0
        )
      RETURNING k.id AS request_id, k.udhetim_id, k.udhetari_id
    ), decremented AS (
      UPDATE udhetimet u
      SET vende = vende - 1
      FROM accepted a
      WHERE u.id = a.udhetim_id
        AND u.shofer_id = ${ownerId}
        AND u.vende > 0
      RETURNING u.id
    ), created_notifications AS (
      INSERT INTO njoftimet (kerkesa_id, marresi_id, lloji)
      SELECT a.request_id, a.udhetari_id, 'pranuar'
      FROM accepted a
      JOIN decremented d ON d.id = a.udhetim_id
      ON CONFLICT (kerkesa_id, lloji) DO NOTHING
      RETURNING id
    )
    SELECT id FROM decremented
  `;

  return updatedTrips.length === 1;
}
