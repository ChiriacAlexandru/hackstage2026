import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
@Injectable()
export class Database extends Pool implements OnModuleDestroy {
 constructor() { super({ connectionString: process.env.DATABASE_URL, max: 10 }); }
 async onModuleDestroy() { await this.end(); }
}
