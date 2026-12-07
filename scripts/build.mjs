import { execSync } from 'node:child_process';

execSync('npm run build --workspace=@dataxscape/web', { stdio: 'inherit' });
