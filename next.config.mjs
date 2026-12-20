import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'drive.google.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'rnnrqwowidhqmmrcgowj.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'g4daaqsu.us-west.insforge.app',
      }
    ],
  },
};

export default withNextIntl(nextConfig);
