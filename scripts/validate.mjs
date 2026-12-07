import { execSync } from 'node:child_process';

execSync('npm run typecheck', { stdio: 'inherit' });
console.log('Workspace validation passed.');
