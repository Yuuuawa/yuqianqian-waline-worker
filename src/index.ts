import { createWalineWorker, D1Store } from '@waline/worker';

export interface Env {
  DB: D1Database;
  JWT_TOKEN: string;
  SITE_URL?: string;
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return createWalineWorker({
      store: new D1Store(env.DB),
      jwtToken: env.JWT_TOKEN,
      siteUrl: env.SITE_URL,
    }).fetch(request, env, ctx);
  },
};
