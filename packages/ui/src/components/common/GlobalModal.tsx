'use client'

import { useModalStore } from '@workspace/ui/stores/useModalStore'
import DynamicConfirmModal from './DynamicConfirmModal'

export default function GlobalModal() {
  const { config, closeModal } = useModalStore()

  if (!config) return null

  return (
    <DynamicConfirmModal
      isOpen={true} // 항상 열림 상태로 렌더링 (store의 config 존재 여부로 제어)
      title={config.title}
      description={config.content}
      variant={config.variant}
      actionText={config.actionText}
      cancelText={config.cancelText}
      onConfirm={() => closeModal(true)}
      onCancel={() => closeModal(false)}
    />
  )
}
