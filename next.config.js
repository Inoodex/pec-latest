/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["192.168.0.238"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "apps.peceduglobal.com",
        // pathname: "**",
      },
      {
        protocol: "https",
        hostname: "www.apps.peceduglobal.com",
        // pathname: "**",
      },
      {
        protocol: "https",
        hostname: "peceduglobal.com",
        // pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

module.exports = nextConfig;
