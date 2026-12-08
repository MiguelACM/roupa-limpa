import type { APIRoute } from 'astro';
import { searchIndex } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(searchIndex('pt')), {
    headers: { 'Content-Type': 'application/json' },
  });
