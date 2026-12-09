export { SubmissionDedupe } from '../../worker/src/dedupe.js';

export default {
  fetch(request) {
    if (new URL(request.url).pathname !== '/jotform') {
      return new Response(null, { status: 404 });
    }
    if (request.method !== 'POST') {
      return new Response(null, { status: 405 });
    }
    return Response.json(
      { status: 'conversion_delivery_paused' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  },
};
