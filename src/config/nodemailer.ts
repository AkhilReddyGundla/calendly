import nodemailer, { Transporter } from "nodemailer";
import { EMAIL_FROM, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER } from "./env";

let transporter: Transporter | null  = null;


export async function getTransporter(){
    if(transporter){
        return transporter;
    }

    const hasUser = SMTP_USER.length > 0;
    const hasPass = SMTP_PASS.length > 0;

    if (hasUser !== hasPass) {
        throw new Error("SMTP_USER and SMTP_PASS must both be configured.");
    }

    const auth = hasUser ? { user: SMTP_USER, pass: SMTP_PASS } : undefined;

    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: false,
        ...(auth ? { auth } : {}),
    })
    await transporter.verify();
    return transporter;
}

export const sendEmail = async(to: string, subject: string, html: string)=>{
    const transporter = getTransporter();
    await (await transporter).sendMail({
        from: EMAIL_FROM,
        to,
        subject,
        html
    });

    console.log(`[nodemailer] Email sent to ${to} with subject ${subject}`);
}