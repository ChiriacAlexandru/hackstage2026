import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { accountHome } from '@/config/app';
import { getMe, logoutSession } from '@/features/public/api/auth';
import { SessionContext, useSession, type Session } from './sessionContext';
export { useSession, type Session, type UserRole } from './sessionContext';

export function SessionProvider({children}:{children:ReactNode}) {
 const [session,setSession]=useState<Session>({role:'guest'});
 const [loading,setLoading]=useState(true);
 const refresh=useCallback(async()=>{ try { const u=await getMe(); setSession({role:u.role,email:u.email,displayName:u.displayName,userId:u.id,profile:u.profile,avatar:u.avatar,details:u.details,emailVerified:u.emailVerified}); } catch {setSession({role:'guest'});} finally {setLoading(false);} },[]);
 useEffect(()=>{void refresh();},[refresh]);
 const loginAsBrand=useCallback(()=>{void refresh();},[refresh]);
 const loginAsCreator=loginAsBrand;
 const switchRole=useCallback(()=>{void refresh();},[refresh]);
 const logout=useCallback(async()=>{await logoutSession();setSession({role:'guest'});},[]);
 return <SessionContext.Provider value={{session,loading,refresh,loginAsBrand,loginAsCreator,switchRole,logout}}>{children}</SessionContext.Provider>;
}

export function RequireAuth({role}:{role:'brand'|'creator'}) {
 const {session,loading}=useSession();
 if(loading) return <p role="status">Se verifica sesiunea...</p>;
 if(session.role==='guest') return <Navigate to="/login" replace />;
 if(session.role!==role) return <Navigate to={accountHome(session.role)} replace />;
 return <Outlet key={session.userId} />;
}
