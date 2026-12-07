const optionalVars = [
  'MONGODB_URI',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

for (const key of optionalVars) {
  const status = process.env[key] ? 'configured' : 'unset (using local fallback in dev)';
  console.log(`${key}: ${status}`);
}
