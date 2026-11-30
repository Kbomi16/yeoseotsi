import { create } from 'zustand'
import { ReactNode } from 'react'

type ModalConfig = {
  title: string
  content: ReactNode
  variant?: 'default' | 'destructive' | 'success' | 'warning'
  actionText?: string
  cancelText?: string
}

type ModalStore = {
  config: (ModalConfig & { resolve: (value: boolean) => void }) | null
  openModal: (config: ModalConfig) => Promise<boolean>
  closeModal: (value: boolean) => void
}

export const useModalStore = create<ModalStore>((set, get) => ({
  config: null,

  // 1단계: 상자를 잠그고 열쇠를 보관함 (The Locker)
  openModal: (config) => {
    return new Promise((resolve) => {
      // [핵심] Promise를 생성하자마자 resolve(열쇠)를
      // 실행하지 않고, 'config'라는 전역 상태에 담아버립니다.
      set({ config: { ...config, resolve } })

      // 이제 이 함수를 호출한 쪽(await openModal)은
      // 여기서 resolve가 호출될 때까지 무한 대기에 빠집니다.
    })
  },

  // 2단계: 유저가 버튼을 누르면 열쇠를 돌림 (The Unlocker)
  closeModal: (value) => {
    // 전역 상태에 저장해뒀던 'config'를 꺼내옵니다.
    const config = get().config

    if (config) {
      // [핵심] 여기서 비로소 아까 저장해둔 'resolve'를 실행합니다!
      // 인자로 받은 value(true 또는 false)를 담아서 보냅니다.
      config.resolve(value)

      // 열쇠를 사용했으니 모달 데이터를 비워 화면에서 치웁니다.
      set({ config: null })
    }
  },
}))
