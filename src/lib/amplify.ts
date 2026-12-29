import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';

const backendUrl = process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL ?? process.env.AMPLIFY_BACKEND_URL;
const publishableKey = process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY;

/**
 * Client-side Data API client. Respects RLS — users only see rows their
 * role/policies allow. Use this in browser components and client actions.
 */
export function createDetailingFreaksClient() {
  if (!backendUrl || !publishableKey) {
    throw new Error(
      'Missing Amplify backend config. Set NEXT_PUBLIC_AMPLIFY_BACKEND_URL and NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY.'
    );
  }
  return createClient(backendUrl, publishableKey);
}

/**
 * Server-side admin Data API client. Uses service_role via AWS SigV4
 * signing — bypasses RLS. Server-side only, never in browser code.
 */
export function createDetailingFreaksAdmin() {
  if (!backendUrl) {
    throw new Error('Missing AMPLIFY_BACKEND_URL for server admin client.');
  }
  return createClient(backendUrl, {
    awsCredentialsProvider: fromNodeProviderChain(),
  });
}
