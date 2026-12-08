import type { APIRoute } from 'astro';
import { searchIndex } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(searchIndex('en')), {
    headers: { 'Content-Type': 'application/json' },
  });
