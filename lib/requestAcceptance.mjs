export function evaluateRequestAcceptance({
  tripOwnerId,
  actorId,
  availableSeats,
  requestStatus,
}) {
  if (tripOwnerId !== actorId) {
    return { allowed: false, status: 403, remainingSeats: availableSeats };
  }

  if (availableSeats <= 0) {
    return { allowed: false, status: 409, remainingSeats: 0 };
  }

  if (requestStatus !== "nepritje") {
    return { allowed: false, status: 409, remainingSeats: availableSeats };
  }

  return {
    allowed: true,
    status: 200,
    remainingSeats: availableSeats - 1,
  };
}
