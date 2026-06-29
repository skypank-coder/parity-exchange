import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project (a stray parent lockfile otherwise
  // makes Next infer the wrong root).
  turbopack: { root: __dirname },
  // node-postgres + the DSQL signer are server-only; keep them external.
  serverExternalPackages: ["pg", "@aws-sdk/dsql-signer"],
};

export default nextConfig;
