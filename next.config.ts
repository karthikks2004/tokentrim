import type { NextConfig } from "next";

const baseHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const csp = (frameAncestors: string) =>
  `frame-ancestors ${frameAncestors}; base-uri 'self'; form-action 'self'; object-src 'none'`;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      // Every page except the widget refuses to be framed.
      {
        source: "/((?!embed$).*)",
        headers: [...baseHeaders, { key: "X-Frame-Options", value: "DENY" }, { key: "Content-Security-Policy", value: csp("'none'") }],
      },
      // The widget is made to sit inside other sites, so it may be framed anywhere.
      { source: "/embed", headers: [...baseHeaders, { key: "Content-Security-Policy", value: csp("*") }] },
    ];
  },
};

export default nextConfig;
