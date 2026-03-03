export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: ["/dashboard/:path*", "/api/prompts/:path*", "/api/versions/:path*", "/api/calls/:path*"],
};
