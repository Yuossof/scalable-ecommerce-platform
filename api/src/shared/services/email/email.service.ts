import { BaseError } from "../../../common/errors/base.error.js";
import { verifyEmailTemplate } from "../../../emails/templates/verify-email.js";
import { sendMail } from "../../../lib/email/email.js";

export class EmailService {
    async sendVerificationEmail(email: string, verificationLink: string) {
        const { error } = await sendMail({
            to: [email],
            subject: "hello",
            from: "Store <noreply@shop.bridge0.tech>",
            html: verifyEmailTemplate(verificationLink)
        })

        if (error) {
            throw new BaseError(
                error.name,
                error.statusCode as number,
                true,
                error.message
            )
        }
    }

}