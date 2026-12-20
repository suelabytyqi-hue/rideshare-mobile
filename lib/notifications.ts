import "server-only";

import { getSql } from "./trips";

export type RideNotification = {
  id: string;
  requestId: string;
  tripId: string;
  kind: "pranuar" | "refuzuar";
  createdAt: string;
  readAt: string | null;
  driverName: string;
  origin: string;
  destination: string;
  departureTime: string;
};

export async function readNotifications(recipientId: string): Promise<RideNotification[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT
      n.id,
      k.id AS request_id,
      k.udhetim_id AS trip_id,
      n.lloji,
      n.krijuar_me,
      n.lexuar_me,
      u.nisja,
      u.destinacioni,
      u.ora,
      p.emri AS driver_name
    FROM njoftimet n
    JOIN kerkesa_vendesh k ON k.id = n.kerkesa_id
    JOIN udhetimet u ON u.id = k.udhetim_id
    LEFT JOIN profilet p ON p.github_id = u.shofer_id
    WHERE n.marresi_id = ${recipientId}
      AND k.udhetari_id = ${recipientId}
    ORDER BY n.krijuar_me DESC, n.id DESC
  `;

  return rows.map((row) => ({
    id: row.id as string,
    requestId: row.request_id as string,
    tripId: row.trip_id as string,
    kind: row.lloji as RideNotification["kind"],
    createdAt: new Date(row.krijuar_me as string).toISOString(),
    readAt: row.lexuar_me ? new Date(row.lexuar_me as string).toISOString() : null,
    driverName: (row.driver_name as string | null) ?? "Shoferi",
    origin: row.nisja as string,
    destination: row.destinacioni as string,
    departureTime: row.ora as string,
  }));
}

export async function markNotificationRead(notificationId: string, recipientId: string) {
  const sql = getSql();
  const rows = await sql`
    UPDATE njoftimet n
    SET lexuar_me = COALESCE(n.lexuar_me, NOW())
    FROM kerkesa_vendesh k
    WHERE n.id = ${notificationId}
      AND n.marresi_id = ${recipientId}
      AND n.kerkesa_id = k.id
      AND k.udhetari_id = ${recipientId}
    RETURNING n.id, k.id AS request_id, k.udhetim_id AS trip_id, n.lexuar_me
  `;
  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id as string,
    requestId: row.request_id as string,
    tripId: row.trip_id as string,
    readAt: new Date(row.lexuar_me as string).toISOString(),
  };
}