import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68c618448d4fa14436fc98ed", 
  requiresAuth: true // Ensure authentication is required for all operations
});
