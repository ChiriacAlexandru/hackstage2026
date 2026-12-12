import { createContext, useContext } from 'react';
import type { AccountProfile, ProfileDetails } from '@/features/public/api/auth';

export type UserRole = 'guest' | 'brand' | 'creator';
export interface DemoSession { role:UserRole; email?:string; displayName?:string; userId?:string; avatar?:string; details?:ProfileDetails; profile?:AccountProfile; emailVerified?:boolean }
interface SessionContextValue {
 session:DemoSession; loading:boolean; refresh:()=>Promise<void>;
 loginAsBrand:(email?:string,name?:string)=>void; loginAsCreator:(email?:string,name?:string)=>void;
 switchRole:(role:UserRole)=>void; logout:()=>Promise<void>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession requires SessionProvider');
  return value;
}
