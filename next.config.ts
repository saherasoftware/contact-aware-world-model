import type { NextConfig } from 'next';
const config: NextConfig = { outputFileTracingIncludes: { '/api/data/*': ['./research-data/**/*'] } };
export default config;
