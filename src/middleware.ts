import { defineMiddleware } from 'astro:middleware';
import { innloggetEpost } from './lib/radgiver/innlogging';

const BESKYTTET = '/radgiver';
/** Under /radgiver, but reachable without a session. */
const APNE = ['/radgiver/logg-inn', '/radgiver/auth/'];

export const onRequest = defineMiddleware(async (context, next) => {
    const { pathname } = context.url;
    const iRadgiver = pathname === BESKYTTET || pathname.startsWith(`${BESKYTTET}/`);
    if (!iRadgiver || context.isPrerendered) return next();

    if (!APNE.some((p) => pathname.startsWith(p))) {
        const epost = innloggetEpost(context.cookies);
        if (!epost) return context.redirect('/radgiver/logg-inn', 303);
        context.locals.epost = epost;
    }

    const response = await next();
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    // netlify.toml's headers only reach the static pages, not the function's responses
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'SAMEORIGIN');
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
    return response;
});
