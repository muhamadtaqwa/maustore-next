import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["mariadb", "@prisma/adapter-mariadb"],
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};

export default config;
