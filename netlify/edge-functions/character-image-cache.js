export default async (request, context) => {
  const source = new URL(request.url).searchParams.get('url')
  const response = await context.next()

  if (!source || (response.status !== 200 && response.status !== 304)) return response

  try {
    const image = new URL(source)
    if (image.origin === 'https://rickandmortyapi.com'
      && /^\/api\/character\/avatar\/[1-9]\d*\.jpeg$/.test(image.pathname)) {
      response.headers.set('Cache-Control', 'public, max-age=36000')
    }
  } catch {
    return response
  }

  return response
}

export const config = { path: '/.netlify/images' }
