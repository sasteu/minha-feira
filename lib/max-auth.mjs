// All imports require a local secret, even if a reverse proxy exposes the app.
export function authorizeMaxWrite(request, expected) {
 if (typeof expected !== 'string' || expected.length < 32) return false;
 if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
 const origin = request.headers.get('origin');
 if (origin && origin !== new URL(request.url).origin) return false;
 const supplied = request.headers.get('authorization') || '';
 const wanted = `Bearer ${expected}`;
 if (supplied.length !== wanted.length) return false;
 let diff = 0;
 for (let i = 0; i < wanted.length; i++) diff |= supplied.charCodeAt(i) ^ wanted.charCodeAt(i);
 return diff === 0;
}
