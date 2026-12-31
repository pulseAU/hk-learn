// For tests only, never deployed: trusts a test key in place of Google's.
import { createLocalJWKSet } from 'jose';
import { makeWorker } from './app.js';

export default makeWorker((env) => createLocalJWKSet({ keys: [JSON.parse(env.TEST_PUBLIC_JWK)] }));
