import { appendFile } from "node:fs/promises"
import { resolve } from "node:path"
import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

const DEV_MAIL_LOG = resolve(process.cwd(), ".dev-mail.jsonl")

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)

  constructor(private readonly config: ConfigService) {}

  sendWorkEmailCode = async (to: string, code: string) => {
    const apiKey = this.config.get<string>("RESEND_API_KEY")?.trim()
    if (apiKey) {
      await this.sendWithResend(apiKey, to, code)
      return
    }

    if (process.env.NODE_ENV === "production") {
      throw new ServiceUnavailableException("메일 발송 설정이 없습니다.")
    }

    await appendFile(
      DEV_MAIL_LOG,
      `${JSON.stringify({ to, code, sentAt: new Date().toISOString() })}\n`,
      "utf8",
    )
    this.logger.log(`개발용 인증 코드를 ${DEV_MAIL_LOG}에 기록했습니다.`)
  }

  private sendWithResend = async (apiKey: string, to: string, code: string) => {
    const from =
      this.config.get<string>("RESEND_FROM_EMAIL")?.trim() ||
      "여섯시 <noreply@yeoseotsi.test>"

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "[여섯시] 회사 이메일 인증 코드",
        text: `인증 코드는 ${code}입니다. 10분 안에 입력해 주세요.`,
      }),
    })

    if (!response.ok) {
      throw new ServiceUnavailableException("인증 코드를 보내지 못했습니다.")
    }
  }
}
