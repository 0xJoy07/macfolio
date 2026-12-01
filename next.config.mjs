export default {
  cleanDistDir: !process.env.JOYOS_KEEP_BUILD_CACHE,
  devIndicators: false,
  experimental: { cpus: 2 },
  async redirects() {
    return [
      {
        source: "/recruiter/index.html",
        destination: "/recruiter",
        permanent: true,
      },
    ];
  },
};
