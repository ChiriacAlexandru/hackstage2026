import { json } from 'express';
import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
async function bootstrap() {
 if(!process.env.DATABASE_URL||!process.env.FRONTEND_URL) throw new Error('DATABASE_URL and FRONTEND_URL are required');
 if(process.env.NODE_ENV==='production'&&(process.env.EMAIL_TRANSPORT==='file'||!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)) throw new Error('Production requires Resend configuration');
 const app=await NestFactory.create(AppModule); app.setGlobalPrefix('api'); app.use(['/api/profiles', '/api/brand/products'], json({limit:'3mb'})); app.use(json()); app.use(helmet()); app.use(cookieParser());
 const origin=new URL(process.env.FRONTEND_URL).origin;
 app.enableCors({origin,credentials:true});
 app.use((req:any,res:any,next:any)=>{ if(!['GET','HEAD','OPTIONS'].includes(req.method)) { if(req.headers.origin&&req.headers.origin!==origin) return res.status(403).json({message:'Origin invalid.'}); if(!req.is('application/json')) return res.status(415).json({message:'Content-Type application/json required.'}); } next(); });
 app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
 app.enableShutdownHooks(); await app.listen(Number(process.env.PORT||3000),'0.0.0.0');
}
bootstrap().catch(()=>{console.error('Backend startup failed. Check configuration and database.');process.exitCode=1;});
