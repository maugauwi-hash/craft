import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const openApi = readFileSync(resolve(__dirname, '../../openapi.yaml'), 'utf8');

describe('OpenAPI deployment error examples', () => {
  it('documents authentication, missing deployment, and unavailable service errors for deployment operations', () => {
    const operations = openApi.match(/  \/deployments\/[^\n]+:[\s\S]*?(?=\n  \/|\ncomponents:)/g) ?? [];

    expect(operations.length).toBeGreaterThan(0);
    for (const operation of operations) {
      expect(operation).toMatch(/'401':[\s\S]*?example:/);
      expect(operation).toMatch(/'404':[\s\S]*?example:/);
      expect(operation).toMatch(/'500':[\s\S]*?example:/);
    }
  });

  it('uses stable public error examples without provider payloads or credentials', () => {
    const deploymentSection = openApi.match(/  \/deployments\/[^\n]+:[\s\S]*?(?=\n  \/|\ncomponents:)/g)?.join('\n') ?? '';

    expect(deploymentSection).toContain("error: 'Unauthorized'");
    expect(deploymentSection).toContain("error: 'Deployment not found'");
    expect(deploymentSection).toContain("error: 'Internal server error'");
    expect(deploymentSection).not.toMatch(/token|secret|providerResponse|rawPayload/i);
  });
});
