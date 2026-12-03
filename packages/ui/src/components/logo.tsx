import type { SVGProps } from "react"

/* 확정 로고(v4)와 동일한 마크: 보라 원 안 흰 숫자 6, 고리가 하트 형태 */
const MARK_PATH =
  "M57,19 C44,23 29,34 28,54 C27,68 42,77 52,83 C62,77 77,68 77,56 C77,46 71,41 65,41 C58,41 54,45 52,48 C50,45 46,41 40,41 C33,41 28.5,46 28.2,55"

type LogoProps = SVGProps<SVGSVGElement> & {
  title?: string
}

export function Logo({ title = "여섯시", className, ...props }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      role="img"
      className={className}
      {...props}
    >
      <title>{title}</title>
      <circle cx="50" cy="50" r="50" fill="#8A42F0" />
      <g transform="translate(50 50) scale(1.0) translate(-52.5 -51.0)">
        <path
          d={MARK_PATH}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={10}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
