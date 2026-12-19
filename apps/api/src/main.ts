import "reflect-metadata"
import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const origins = (process.env.WEB_ORIGINS ?? "http://localhost:3010,http://localhost:3011")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
  app.enableCors({
    origin: origins,
    allowedHeaders: ["authorization", "content-type"],
  })
  const port = Number(process.env.PORT) || 4000
  await app.listen(port)
}

bootstrap()
