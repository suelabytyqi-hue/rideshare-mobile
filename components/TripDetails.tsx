"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Trip } from "@/lib/trips";
import type { LiveState } from "@/lib/requests";
import type { FavoriteSummary } from "@/lib/favorites";
import MeetingPoint from "@/components/MeetingPoint";

type FavoriteStatus = "idle" | "pending" | "saved" | "error";

function isFavoriteSummary(value: unknown): value is FavoriteSummary {
  return (
    typeof value === "object" &&
    value !== null &&
    "isFavorite" in value &&
    typeof value.isFavorite === "boolean" &&
    "count" in value &&
    typeof value.count === "number"
  );
}

function CarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 40" className="car-icon" fill="none">
      <path d="m12 24 4-10c1-3 3-4 7-4h17c4 0 6 1 8 5l5 9 4 3v8H7v-8l5-3Z" fill="currentColor" opacity=".18" />
      <path d="m12 24 4-10c1-3 3-4 7-4h17c4 0 6 1 8 5l5 9 4 3v8H7v-8l5-3Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="m19 22 3-8h18l5 9H19Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="18" cy="34" r="4" fill="white" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="47" cy="34" r="4" fill="white" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}

function PendingClock() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2" />
      <path d="M16 9v7l5 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TripDetails({
  trip,
  signedIn,
  initialFavorite,
  showFailureTest,
  initialLive,
  role,
}: {
  trip: Trip;
  signedIn: boolean;
  initialFavorite: FavoriteSummary;
  showFailureTest: boolean;
  initialLive: LiveState | null;
  role: "udhetar" | "shofer" | null;
}) {
  const [live, setLive] = useState<LiveState | null>(initialLive);
  const [offline, setOffline] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const pollingRef = useRef(false);
  const [favorite, setFavorite] = useState(initialFavorite);
  const [favoriteStatus, setFavoriteStatus] = useState<FavoriteStatus>(
    initialFavorite.isFavorite ? "saved" : "idle",
  );
  const [favoriteError, setFavoriteError] = useState<string | null>(null);
  const [simulateFavoriteFailure, setSimulateFavoriteFailure] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let stopped = false;

    async function refreshLive() {
      if (pollingRef.current || stopped) return;
      pollingRef.current = true;
      try {
        const response = await fetch(`/api/udhetimet/${encodeURIComponent(trip.id)}/gjendja`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Leximi i gjendjes dështoi.");
        const result: unknown = await response.json();
        if (
          typeof result !== "object" ||
          result === null ||
          !("state" in result)
        ) throw new Error("Përgjigjja e gjendjes nuk është e vlefshme.");
        setLive(result.state as LiveState);
        setOffline(false);
      } catch (error) {
        if (!stopped) {
          console.error("Sinkronizimi i gjendjes dështoi.", error);
          setOffline(true);
        }
      } finally {
        pollingRef.current = false;
      }
    }

    void refreshLive();
    const timer = window.setInterval(() => void refreshLive(), 5000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [signedIn, trip.id]);

  async function requestSeat() {
    if (offline) return;
    setRequestError(null);
    setRequesting(true);

    try {
      const response = await fetch(`/api/udhetimet/${encodeURIComponent(trip.id)}/gjendja`, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "kerkese" }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Kërkesa për vend nuk mund të kontrollohej.";
        throw new Error(message);
      }

      if (typeof result === "object" && result !== null && "state" in result) {
        setLive(result.state as LiveState);
        setOffline(false);
      }
    } catch (error) {
      console.error("Kërkesa për vend nuk mund të kontrollohej.", error);
      setRequestError(
        error instanceof Error
          ? error.message
          : "Kërkesa për vend nuk mund të kontrollohej. Provo përsëri.",
      );
    } finally {
      setRequesting(false);
    }
  }

  async function acceptRequest(requestId: string) {
    if (offline || requesting) return;
    setRequestError(null);
    setRequesting(true);
    try {
      const response = await fetch(`/api/udhetimet/${encodeURIComponent(trip.id)}/gjendja`, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "prano", requestId }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Pranimi nuk mund të kryhej.";
        throw new Error(message);
      }
      if (typeof result === "object" && result !== null && "state" in result) {
        setLive(result.state as LiveState);
        setOffline(false);
      }
    } catch (error) {
      console.error("Pranimi i kërkesës dështoi.", error);
      setRequestError(error instanceof Error ? error.message : "Pranimi nuk mund të kryhej.");
    } finally {
      setRequesting(false);
    }
  }

  async function saveTrip() {
    if (!signedIn || favoriteStatus === "pending" || favorite.isFavorite) return;

    const previousFavorite = favorite;
    setFavorite({ isFavorite: true, count: previousFavorite.count + 1 });
    setFavoriteStatus("pending");
    setFavoriteError(null);

    try {
      const response = await fetch(`/api/udhetimet/${encodeURIComponent(trip.id)}/preferim`, {
        method: "POST",
        cache: "no-store",
        headers: simulateFavoriteFailure ? { "x-test-failure": "true" } : undefined,
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Udhëtimi nuk u ruajt. Provo përsëri.";
        throw new Error(message);
      }

      if (
        typeof result !== "object" ||
        result === null ||
        !("favorite" in result) ||
        !isFavoriteSummary(result.favorite)
      ) {
        throw new Error("Përgjigjja e serverit për preferimin nuk është e vlefshme.");
      }

      setFavorite(result.favorite);
      setFavoriteStatus("saved");
    } catch (error) {
      console.error("Preferimi i udhëtimit dështoi.", error);
      setFavorite(previousFavorite);
      setFavoriteStatus("error");
      setFavoriteError(
        error instanceof Error ? error.message : "Udhëtimi nuk u ruajt. Provo përsëri.",
      );
    }
  }

  return (
    <section className="detail-card" aria-label={`Detajet e udhëtimit nga ${trip.nisja}`}>
      <div className="driver-row">
        <span className="avatar" aria-hidden="true">{trip.nisja.slice(0, 2).toUpperCase()}</span>
        <div className="driver-info">
          <h2>{trip.nisja} → {trip.destinacioni}</h2>
          <p>Udhëtimi #{trip.id}</p>
        </div>
        <span className="trip-time">{trip.ora}</span>
      </div>

      <div className="car-detail-row">
        <div className="car-badge sky"><CarIcon /></div>
        <div>
          <h3>Nisja nga {trip.nisja}</h3>
          <p>{trip.vendtakimi}</p>
        </div>
      </div>

      <div className="route-box" aria-label="Itinerari">
        <div className="route-point">
          <span className="route-dot" aria-hidden="true" />
          <div><span className="route-label">Nisja · {trip.ora}</span><div className="route-address">{trip.vendtakimi} ({trip.nisja})</div></div>
          <span className="route-time">{trip.ora}</span>
        </div>
        <div className="route-point">
          <span className="route-dot destination" aria-hidden="true" />
          <div><span className="route-label">Destinacioni</span><div className="route-address">{trip.destinacioni}</div></div>
          <span className="route-time">{trip.destinacioni}</span>
        </div>
      </div>

      <div className="trip-facts">
        <div className="fact"><span className="fact-label">Vendet e lira</span><span className="fact-value">{live?.availableSeats ?? trip.vende} vende</span></div>
        <div className="fact"><span className="fact-label">Ora e nisjes</span><span className="fact-value">{trip.ora}</span></div>
      </div>

      <MeetingPoint />

      <section className="favorite-panel" aria-label="Preferimi i udhëtimit">
        <div>
          <strong>Të preferuarat</strong>
          <span className="favorite-count">{favorite.count}</span>
          <p>Preferim personal · jo rezervim</p>
        </div>
        {signedIn ? (
          <div className="favorite-actions">
            <button
              className="favorite-button"
              type="button"
              onClick={saveTrip}
              disabled={favoriteStatus === "pending" || favorite.isFavorite}
              aria-pressed={favorite.isFavorite}
            >
              <span aria-hidden="true">{favorite.isFavorite ? "★" : "☆"}</span>{" "}
              {favoriteStatus === "pending"
                ? "Po ruhet…"
                : favorite.isFavorite
                  ? "I ruajtur"
                  : favoriteStatus === "error"
                    ? "Provo përsëri"
                    : "Ruaj udhëtimin"}
            </button>
            <p className="favorite-message" role={favoriteStatus === "error" ? "alert" : "status"} aria-live="polite">
              {favoriteStatus === "pending"
                ? "Po presim konfirmimin e serverit."
                : favoriteStatus === "saved"
                  ? "U ruajt te të preferuarat."
                  : favoriteError ?? "Nuk është te të preferuarat."}
            </p>
            {showFailureTest && (
              <label className="favorite-test-toggle">
                <input
                  type="checkbox"
                  checked={simulateFavoriteFailure}
                  onChange={(event) => setSimulateFavoriteFailure(event.target.checked)}
                  disabled={favoriteStatus === "pending"}
                />
                Simulo refuzimin para shkrimit (vetëm zhvillim)
              </label>
            )}
          </div>
        ) : (
          <div className="favorite-actions">
            <Link href="/panel" className="favorite-login">Hyr me GitHub për ta ruajtur</Link>
            <p className="favorite-message">Preferimet lidhen me llogarinë tënde.</p>
          </div>
        )}
      </section>

      {offline && (
        <div className="pending-panel" role="alert" aria-live="assertive">
          <h2>Po rilidhemi · të dhënat mund të jenë të vjetra</h2>
          <p>Veprimet që kërkojnë rrjet janë të bllokuara.</p>
        </div>
      )}
      {live?.isOwner ? (
        <div className="pending-panel" role="status" aria-live="polite">
          <h2>Kërkesat për vend</h2>
          {live.requests.length === 0 ? (
            <p>Nuk ka kërkesa për këtë udhëtim.</p>
          ) : live.requests.map((request) => (
            <div className="driver-response" key={request.requestId}>
              <p>
                {request.travelerName ?? "Udhëtari"} ·{" "}
                {request.status === "nepritje" ? "Në pritje" : "E pranuar"}
              </p>
              {request.status === "nepritje" && (
                <div className="driver-response-actions">
                  <button
                    type="button"
                    className="response-button confirm-button"
                    onClick={() => acceptRequest(request.requestId)}
                    disabled={requesting || offline || live.availableSeats <= 0}
                  >
                    {requesting
                      ? "Po ruhet…"
                      : live.availableSeats <= 0
                        ? "Nuk ka vende të lira"
                        : "Prano kërkesën"}
                  </button>
                </div>
              )}
            </div>
          ))}
          {requestError && <p role="alert">{requestError}</p>}
        </div>
      ) : (live?.availableSeats ?? trip.vende) <= 0 && live?.status !== "pranuar" ? (
        <div className="pending-panel" role="status" aria-live="polite">
          <div className="pending-clock"><PendingClock /></div>
          <h2>Nuk ka vende të lira</h2>
          <p>
            {live?.status === "nepritje"
              ? "Kërkesa jote mbetet në pritje; vendi nuk është konfirmuar."
              : "Kërkesa për vend nuk është më aktive për këtë udhëtim."}
          </p>
        </div>
      ) : live?.status ? (
        <div className="pending-panel" role="status" aria-live="polite">
          <div className="pending-clock"><PendingClock /></div>
          <h2>{live.status === "nepritje" ? "Kërkesa në pritje" : "Vendi u konfirmua"}</h2>
          <p>
            {live.status === "nepritje"
              ? "Kërkesa u ruajt në server dhe gjendja përditësohet automatikisht."
              : "Shoferi e konfirmoi vendin dhe vendi u ul në server."}
          </p>
          <span className={`pending-status ${live.status === "pranuar" ? "confirmed-status" : ""}`}>
            <i /> {live.status === "nepritje" ? "Në pritje" : "E konfirmuar"}
          </span>
          {requestError && <p role="alert">{requestError}</p>}
        </div>
      ) : (
        <>
          <div className="info-list">
            <div className="info-item"><span className="info-check">✓</span><span>Informacioni i udhëtimit lexohet nga databaza.</span></div>
            <div className="info-item"><span className="info-check">✓</span><span>Kërkesa dhe vendet ruhen në Neon.</span></div>
          </div>
          <button className="request-button" type="button" onClick={role === "shofer" ? undefined : requestSeat} disabled={requesting || offline || role === "shofer"}>
            {requesting ? "Duke kontrolluar..." : <>Kërko një vend <span aria-hidden="true">→</span></>}
          </button>
          {requestError && <p role="alert">{requestError}</p>}
          <p className="request-hint">Përditësim automatik çdo 5 sekonda.</p>
        </>
      )}
      <p className="simulation-note">Gjendja lexohet nga serveri; vendet dhe statusi ruhen në databazë.</p>
    </section>
  );
}
