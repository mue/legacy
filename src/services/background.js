const CDN = 'https://cdn.muetab.com/img/fhd';

export async function background(request, env, ctx, [, id, version, width]) {
  const cached = await caches.default.match(request);
  if (cached) return cached;

  try {
    const source = await fetch(`${CDN}/${id}.webp?v=${version}`, {
      signal: AbortSignal.timeout(8000),
    });

    if (!source.ok) throw new Error(`CDN returned ${source.status}`);

    const result = await env.IMAGES.input(source.body)
      .transform({
        width: Number(width),
        ...(width === '640' && { height: 480, fit: 'cover' }),
        brightness: 0.65,
      })
      .output({ format: 'image/jpeg', quality: 70 });

    const response = new Response(result.response().body, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=2592000' },
    });

    ctx.waitUntil(caches.default.put(request, response.clone()));
    return response;
  } catch (error) {
    console.error('Background failed:', error);
    return env.ASSETS.fetch(new URL(`/3-${width}.jpg`, request.url));
  }
}
