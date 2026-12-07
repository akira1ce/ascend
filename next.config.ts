import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	async redirects() {
		return [
			{
				source: "/sea-sea-brush/sea-sea-brush-01",
				destination: "/sea-sea-brush/data-analysis/01",
				permanent: true,
			},
		];
	},
};

export default nextConfig;
