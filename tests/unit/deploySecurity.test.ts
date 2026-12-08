import fs from 'fs';
import path from 'path';

describe('deployment & env template secret hygiene', () => {
  const root = process.cwd();
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const envExample = fs.readFileSync(path.join(root, '.env.example'), 'utf8');

  it('binds sensitive credentials via Cloud Run --set-secrets without hardcoded APM keys', () => {
    const deploy: string = pkg.scripts.deploy;
    expect(deploy).not.toMatch(/ELASTIC_APM_API_KEY=[A-Za-z0-9+/=]{16,}/);
    expect(deploy).toContain('--set-secrets=');
    expect(deploy).toContain('ELASTIC_APM_API_KEY=ELASTIC_APM_API_KEY:latest');
    expect(deploy).toContain('EMAIL_PASS=EMAIL_PASS:latest');
    expect(deploy).toContain('WAVALIDATOR_API_KEY=WAVALIDATOR_API_KEY:latest');
  });

  it('uses only non-sensitive placeholders in .env.example', () => {
    expect(envExample).not.toContain('ADMIN_PASSCODE=admin123');
    expect(envExample).not.toContain('WAVALIDATOR_API_KEY=11488');
  });
});
