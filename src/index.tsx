/** @jsx jsx */
import { Hono } from 'hono'
import { jsx } from 'hono/jsx'
import Layout from './components/Layout'

type Bindings = {
  r_2_image_upload: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', (c) => {
  return c.html(
    <Layout>
      <h1>Завантаження зображень</h1>
      <div class="card">
        <form method="POST" action="/upload" enctype="multipart/form-data"> 
          <input type="file" name="file" accept="image/*" required />
          <button type="submit">Завантажити зображення</button>
        </form>
      </div>
    </Layout>
  )
})

app.notFound((c) => {
  return c.html(
    <Layout>
      <h1>404 - Сторінку не знайдено</h1>
      <p>Вибачте, сторінка, яку ви шукаєте, не існує.</p>
    </Layout>
  )
})

app.get('upload', (c) => {
  return c.html(
    <Layout>
      <h1>Помилка завантаження</h1>
      <p>Сталася помилка під час завантаження зображення. Спробуйте ще раз.</p>
    </Layout>
  )
})

app.post('/upload', async (c) => {
  const formData = await c.req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return c.redirect('/upload')
  }

  const bucket = c.env.r_2_image_upload
  const objectKey = `${Date.now()}-${file.name}`
  await bucket.put(objectKey, file.stream(), {
    httpMetadata: {
      contentType: file.type,
    },
  })

  return c.redirect('/image-feed')
})

app.get('/images/:filename', async (c) => {
  const filename = c.req.param('filename')
  const bucket = c.env.r_2_image_upload
  
  const object = await bucket.get(filename)
  
  if (!object) {
    return c.notFound()
  }
  
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType || 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000',
    },
  })
})

app.get('/image-feed', async (c) => {
  const bucket = c.env.r_2_image_upload
  const listed = await bucket.list()
  const images = listed.objects.map(obj => obj.key)

  return c.html(
    <Layout>
      <h1>Стрічка зображень</h1>
      <div class="card">
        {images.length === 0 ? (
          <p>Немає завантажених зображень.</p>
        ) : (
          images.map((image) => (
            <div style="margin-bottom: 1.5rem;">
              <img src={`/images/${image}`} alt={image} style="max-width: 100%; border-radius: 8px;" />
            </div>
          ))
        )}
      </div>
    </Layout>
  )
})

export default app
