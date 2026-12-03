/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "thedeepdive.ca", pathname: "/wp-content/uploads/**" },
      { protocol: "https", hostname: "abovebeyondsummit.com", pathname: "/**" },
    ],
  },
  // Ensure the invoice-PDF font files ship inside the Vercel serverless
  // function bundle. Without this, /public assets aren't traced into the
  // function's filesystem and fs.readFileSync() from src/lib/pdf.ts 404s
  // at runtime — surfacing as "unknown font format" from fontkit.
  outputFileTracingIncludes: {
    // pdfkit 0.21 lazy-loads its standard fonts (Helvetica etc.) via a
    // dynamic require that the tracer can't see — ship them explicitly.
    "/api/invoices/**": ["./public/fonts/**", "./node_modules/pdfkit/js/standard-fonts/**"],
    "/api/**": ["./public/fonts/**", "./node_modules/pdfkit/js/standard-fonts/**"],
  },
};
export default nextConfig;
