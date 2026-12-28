import { Global, Module } from "@nestjs/common"
import { DevStoreService } from "./dev-store.service"

@Global()
@Module({
  providers: [DevStoreService],
  exports: [DevStoreService],
})
export class DevStoreModule {}
