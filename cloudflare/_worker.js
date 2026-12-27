// GitHub Pages builds the site on main. Its HTML uses /chanukah-school/ asset URLs.
const prefix = '/chanukah-school/';

export default {
  async fetch(request) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    const { pathname, search } = new URL(request.url);
    const path = pathname.startsWith(prefix) ? pathname : prefix + pathname.slice(1);
    const origin = new URL('https://michaldim.github.io');
    origin.pathname = path;
    origin.search = search;

    // Only forward public file requests, never visitor credentials or cookies.
    const headers = new Headers();
    if (request.headers.has('Range')) headers.set('Range', request.headers.get('Range'));
    const response = await fetch(origin, {
      method: request.method,
      headers,
      redirect: 'manual',
      cache: 'no-store',
    });
    const result = new Response(response.body, response);
    if (!path.startsWith(prefix + 'static/')) {
      result.headers.set('Cache-Control', 'no-cache');
    }
    return result;
  },
};
