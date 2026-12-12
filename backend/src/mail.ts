import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
@Injectable()
export class MailService {
 async send(to: string, purpose: 'verify'|'reset', token: string) {
  const path = purpose === 'verify' ? '/verify-email' : '/reset-password';
  const link = `${process.env.FRONTEND_URL}${path}?token=${encodeURIComponent(token)}`;
  const subject = purpose === 'verify' ? 'Confirmă adresa de email' : 'Resetează parola';
  const text = `${subject}: ${link}\nDacă nu ai solicitat această acțiune, ignoră acest email.`;
  if (process.env.EMAIL_TRANSPORT === 'file' && process.env.NODE_ENV !== 'production') {
   await mkdir('.mail',{recursive:true}); await writeFile(`.mail/${Date.now()}-${randomUUID()}.json`,JSON.stringify({to,subject,text},null,2)); return;
  }
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM!,to,subject,text});
  if(error) throw new Error('Email delivery failed');
 }
}
