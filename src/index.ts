import { Hono } from 'hono'

type Bindings = {
  r_2_image_upload: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', (c) => {
  return c.html(`
    <html>
      <body>
        <h1>Hello, Hono with R2!</h1>
      </body>
    </html>
  `)
})

export default app
