import type { NextConfig } from "next";
import { execSync } from "child_process";

function getBuildCommit(): string {
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "unknown";
  }
}

const nextConfig: NextConfig = {
  env: {
    BUILD_COMMIT: getBuildCommit(),
    BUILD_TIME: new Date().toISOString(),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "oshoqzcuvxmzyjbocovr.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    // proxy.ts's matcher covers nearly every route, and this version of
    // Next.js buffers every request body that passes through it in memory,
    // silently truncating anything over the default 10MB (no error — the
    // route handler just receives a corrupted/partial multipart body and
    // fails to parse it). Raised to cover video uploads
    // (app/api/portal/content-pipeline/upload-video) up to the same 500MB
    // pre-compression ceiling enforced there.
    proxyClientMaxBodySize: "500mb",
  },
  // ffmpeg-static resolves its binary path via __dirname internally, which
  // breaks (resolves to a bogus bundler-virtual path) if Next.js bundles it
  // into the Route Handler's server bundle. Excluding it here makes Next.js
  // use Node's native require instead, preserving the real filesystem path.
  serverExternalPackages: ["ffmpeg-static"],
  allowedDevOrigins: [
    "192.168.1.35",
    "192.168.1.35:3000",
    "10.250.13.78",
    "localhost:3000",
    "lincsknee.com",
    "www.lincsknee.com",
    "lincsknee.com:3000",
    "www.lincsknee.com:3000",
    "lincsknee.com:80",
    "www.lincsknee.com:80"
  ],
  async redirects() {
    return [
      // One address for search engines: lincsknee.com goes to www.lincsknee.com.
      // API routes are left alone so callers that don't follow redirects keep working.
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "lincsknee.com" }],
        destination: "https://www.lincsknee.com/:path",
        permanent: true,
      },
      // Merged into the sports injuries article (see MERGED_ARTICLE_SLUGS).
      {
        source: "/education/faqs/is-running-bad-for-your-knees-what-modern-joint-science-actually-says",
        destination: "/education/sports-knee-injuries/is-running-bad-for-knees",
        permanent: true,
      },
      // Replaced by the corrected evidence review (see MERGED_ARTICLE_SLUGS).
      {
        source: "/education/faqs/is-running-bad-for-your-knees-what-modern-joint-science-actually-says-technical",
        destination: "/education/sports-knee-injuries/running-and-knee-osteoarthritis-evidence-review",
        permanent: true,
      },
      // Printed on the review cards and in their QR code, so never remove it.
      // Temporary on purpose: browsers don't cache it, so the Google link can change without a reprint.
      {
        source: "/review",
        destination: "https://g.page/r/CYqSfdXK1SGEEBM/review",
        permanent: false,
      },
      // Replaced by the corrected article (see MERGED_ARTICLE_SLUGS).
      {
        source: "/education/knee-arthritis/arthrosamid-hydrogel-a-long-acting-knee-cushion-injection-for-osteoarthritis-pain",
        destination: "/education/knee-arthritis/arthrosamid-injection-for-knee-arthritis",
        permanent: true,
      },
      // Hidden template article (see HIDDEN_TEMPLATED_ARTICLE_SLUGS) that Google still
      // shows; the injection page answers the same searches.
      {
        source: "/education/injections/arthrosamid-hydrogel-guide",
        destination: "/injections/arthrosamid",
        permanent: true,
      },
      {
        source: "/clinician",
        destination: "/portal/clinician-intake",
        permanent: true,
      },
      {
        source: "/clinician-portal",
        destination: "/portal/clinician-intake",
        permanent: true,
      },
      {
        source: "/portal/clinician",
        destination: "/portal/clinician-intake",
        permanent: true,
      },
      {
        source: "/portal/clinician-portal",
        destination: "/portal/clinician-intake",
        permanent: true,
      },
      {
        source: "/business",
        destination: "/portal/business",
        permanent: true,
      },
      {
        source: "/dashboard",
        destination: "/portal/business",
        permanent: true,
      },
      {
        source: "/business-portal",
        destination: "/portal/business",
        permanent: true,
      },
      {
        source: "/portal/dashboard",
        destination: "/portal/business",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
