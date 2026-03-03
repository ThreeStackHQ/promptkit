export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

export function corsResponse(status = 204): Response {
  return new Response(null, { status, headers: corsHeaders });
}

export function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  Object.entries(corsHeaders).forEach(([k, v]) => headers.set(k, v));
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export function jsonCors(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: corsHeaders });
}
