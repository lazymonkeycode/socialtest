import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
   serverActions: {
    bodySizeLimit: "10mb"   // o el tamaño que necesites
  }
};

export default nextConfig;
