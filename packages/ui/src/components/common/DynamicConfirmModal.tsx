import {
  AlertCircleIcon,
  CheckCircle2Icon,
  Trash2Icon,
  HelpCircleIcon,
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@workspace/ui/components/alert-dialog'
import { ReactNode } from 'react'
import { cn } from '@workspace/ui/lib/utils'

type DynamicConfirmModalProps = {
  trigger?: ReactNode
  isOpen: boolean
  onCancel?: () => void
  variant?: 'default' | 'destructive' | 'success' | 'warning'
  title: string // 제목
  description: string | ReactNode // 내용
  actionText?: string // 확인 버튼 문구
  cancelText?: string // 취소 버튼 문구
  onConfirm: () => void // 확인 클릭 시 실행
  isLoading?: boolean // 로딩 상태
}

export default function DynamicConfirmModal({
  trigger,
  isOpen,
  onCancel,
  variant = 'default',
  title,
  description,
  actionText = '확인',
  cancelText = '취소',
  onConfirm,
  isLoading = false,
}: DynamicConfirmModalProps) {
  const variantConfig = {
    default: {
      icon: <HelpCircleIcon className="h-5 w-5" />,
      colorClass: 'bg-primary/10 text-primary',
      buttonVariant: 'default' as const,
    },
    destructive: {
      icon: <Trash2Icon className="h-5 w-5" />,
      colorClass: 'bg-destructive/10 text-destructive',
      buttonVariant: 'destructive' as const,
    },
    success: {
      icon: <CheckCircle2Icon className="h-5 w-5" />,
      colorClass: 'bg-green-500/10 text-green-600',
      buttonVariant: 'default' as const,
    },
    warning: {
      icon: <AlertCircleIcon className="h-5 w-5" />,
      colorClass: 'bg-yellow-500/10 text-yellow-600',
      buttonVariant: 'default' as const,
    },
  }

  const { icon, colorClass, buttonVariant } = variantConfig[variant]

  const handleCancel = () => {
    if (onCancel) {
      onCancel() // Zustand 스토어 정리
    }
  }

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(next) => {
        if (!next) handleCancel()
      }}
    >
      {trigger ? (
        <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      ) : null}

      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className={cn(colorClass)}>{icon}</AlertDialogMedia>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading} onClick={handleCancel}>
            {cancelText}
          </AlertDialogCancel>

          <AlertDialogAction
            variant={buttonVariant}
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              variant === 'success' && 'bg-green-600 hover:bg-green-700',
              variant === 'warning' && 'bg-yellow-600 hover:bg-yellow-700',
            )}
          >
            {isLoading ? '처리 중...' : actionText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
