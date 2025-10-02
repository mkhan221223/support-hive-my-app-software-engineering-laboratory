import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Utilities to create a short-lived, signed cookie in Edge runtime (Web Crypto)
const encoder = new TextEncoder();
function b64url(ab: ArrayBuffer): string {
  const bytes = new Uint8Array(ab);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  const b64 = btoa(binary);
  return b64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
async function hmacSign(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return b64url(sig);
}

function getResetCookieSecret(): string {
  // Prefer a dedicated secret; fall back to a general app secret, else a dev default.
  return (
    process.env.PASSWORD_RESET_ALLOW_COOKIE_SECRET ||
    process.env.APP_SECRET ||
    "insecure_dev_reset_secret"
  );
}

export async function middleware(req: NextRequest) {
  // Protect reset-password: require arriving via email link (token in URL) or a short-lived allow cookie
  if (req.nextUrl.pathname === "/reset-password") {
    const allow = req.cookies.get("sh_reset_allow")?.value;
    const token = req.nextUrl.searchParams.get("token");

    // If we don't have an allow cookie and no token, deny access
    if (!allow && !token) {
      const url = req.nextUrl.clone();
      url.pathname = "/forgot-password";
      url.search = "";
      return NextResponse.redirect(url);
    }

    // If token is present, mint a short-lived signed allow cookie (5 minutes) and proceed
    if (token && !allow) {
      const nowSec = Math.floor(Date.now() / 1000);
      const rnd = Math.random().toString(36).slice(2, 10);
      const payload = `rp.${nowSec}.${rnd}`;
      const sig = await hmacSign(payload, getResetCookieSecret());
      const value = `${nowSec}.${rnd}.${sig}`;
      const res = NextResponse.next();
      res.cookies.set({
        name: "sh_reset_allow",
        value,
        httpOnly: true,
        path: "/reset-password",
        maxAge: 60 * 5, // 5 minutes
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
      return res;
    }

    // If we have an allow cookie, verify signature and freshness
    if (allow && !token) {
      const parts = allow.split(".");
      if (parts.length === 3) {
        const [tsStr, rnd, sig] = parts;
        const ts = Number(tsStr);
        const ageSec = Math.floor(Date.now() / 1000) - ts;
        const payload = `rp.${tsStr}.${rnd}`;
        const expected = await hmacSign(payload, getResetCookieSecret());
        const valid = sig === expected && ageSec >= 0 && ageSec <= 60 * 5;
        if (valid) {
          return NextResponse.next();
        }
      }
      const url = req.nextUrl.clone();
      url.pathname = "/forgot-password";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }
  // If a signed-in user tries to visit auth pages, send them to the app
  if (req.nextUrl.pathname === "/sign-in" || req.nextUrl.pathname === "/sign-up") {
    const sid = req.cookies.get("sh_sid")?.value;
    if (sid) {
      const url = req.nextUrl.clone();
      url.pathname = "/app";
      url.search = ""; // clear any prior search params
      return NextResponse.redirect(url);
    }
  }

  if (req.nextUrl.pathname.startsWith("/app")) {
    const sid = req.cookies.get("sh_sid")?.value;
    if (!sid) {
      const url = req.nextUrl.clone();
      url.pathname = "/sign-in";
      url.searchParams.set("from", req.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  // Apply middleware to protected app routes and auth pages (including trailing slashes)
  matcher: ["/app/:path*", "/sign-in/:path*", "/sign-up/:path*", "/reset-password"],
};
