export type Ranges = { hookshot?: number; longshot?: number };

// Each percentage acts on its own stock limit. Omit a tool at its default.
export function rangeRequest(hookshot: number, longshot: number): Ranges | undefined {
  const request: Ranges = {};
  if (Number.isInteger(hookshot) && hookshot > 100 && hookshot <= 300) request.hookshot = hookshot;
  if (Number.isInteger(longshot) && longshot > 100 && longshot <= 300) request.longshot = longshot;
  return request.hookshot === undefined && request.longshot === undefined ? undefined : request;
}
