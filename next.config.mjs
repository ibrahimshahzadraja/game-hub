/** @type {import('next').NextConfig} */
const nextConfig = {
    reactCompiler: true,
    images: {
        unoptimized: true,
    },
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
};

export default nextConfig;
