import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getMe, logoutSession } from '@/features/public/api/auth';
export type UserRole = 'guest' | 'brand' | 'creator';
export interface DemoSession { role:UserRole; email?:string; displayName?:string; userId?:string }
interface SessionContextValue {
 session:DemoSession; loading:boolean; refresh:()=>Promise<void>;
 loginAsBrand:(email?:string,name?:string)=>void; loginAsCreator:(email?:string,name?:string)=>void;
 switchRole:(role:UserRole)=>void; logout:()=>Promise<void>;
}
const SessionContext=createContext<SessionContextValue>(null!);
export function SessionProvider({children}:{children:ReactNode}) {
 const [session,setSession]=useState<DemoSession>({role:'guest'});
 const [loading,setLoading]=useState(true);
 const refresh=useCallback(async()=>{ try { const u=await getMe(); setSession({role:u.role,email:u.email,displayName:u.displayName,userId:u.id}); } catch {setSession({role:'guest'});} finally {setLoading(false);} },[]);
 useEffect(()=>{void refresh();},[refresh]);
 const loginAsBrand=useCallback(()=>{void refresh();},[refresh]);
 const loginAsCreator=loginAsBrand;
 const switchRole=useCallback(()=>{void refresh();},[refresh]);
 const logout=useCallback(async()=>{await logoutSession();setSession({role:'guest'});},[]);
 return <SessionContext.Provider value={{session,loading,refresh,loginAsBrand,loginAsCreator,switchRole,logout}}>{children}</SessionContext.Provider>;
}
export const useSession=()=>useContext(SessionContext);
export function RequireAuth({role}:{role:'brand'|'creator'}) {
 const {session,loading}=useSession();
 if(loading) return <p role="status">Se verifica sesiunea...</p>;
 if(session.role==='guest') return <Navigate to="/login" replace />;
 if(session.role!==role) return <Navigate to={`/${session.role}/dashboard`} replace />;
 return <Outlet />;
}
