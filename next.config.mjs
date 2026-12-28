/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Remote photos used on the site (verified to load):
  // Unsplash blood-donation photos. Testimonial portraits are
  // embedded in lib/testimonialPhotos.js, so no host is needed.
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default nextConfig;
