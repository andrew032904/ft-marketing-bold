/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // don't advertise the framework

  async headers() {
    // Security headers applied to every route. SSL/HTTPS itself is provided by
    // the host (Vercel auto-provisions a free, auto-renewing certificate); HSTS
    // below tells browsers to only ever connect over HTTPS.
    const securityHeaders = [
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      { key: "X-DNS-Prefetch-Control", value: "on" },
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          // Next.js inline scripts + Framer Motion require unsafe-inline/unsafe-eval
          "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
          "style-src 'self' 'unsafe-inline'",
          // WebGL shaders need blob: workers
          "worker-src 'self' blob:",
          "img-src 'self' data: blob:",
          "font-src 'self'",
          // Resend email sends go server-side only — no client fetch needed
          "connect-src 'self'",
          "frame-ancestors 'none'",
        ].join("; "),
      },
    ];

    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
