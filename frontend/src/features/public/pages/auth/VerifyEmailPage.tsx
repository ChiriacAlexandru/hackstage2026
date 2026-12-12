import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { verifyEmail } from '../../api/auth';
import { AuthCard } from '../../shared/components/layout';
import { Button } from '../../shared/components/ui';
export default function VerifyEmailPage() {
 const [params]=useSearchParams(); const [message,setMessage]=useState('Confirmă adresa de email pentru a activa contul.');
 const [loading,setLoading]=useState(false); const [done,setDone]=useState(false);
 return <AuthCard title="Confirmare email"><p role="status">{message}</p><Button loading={loading} disabled={done||!params.get('token')} onClick={async()=>{setLoading(true);try {const result=await verifyEmail(params.get('token')!);setMessage(result.message);setDone(true);}catch {setMessage('Link invalid sau expirat. Solicită un email nou din pagina de autentificare.');}finally {setLoading(false);}}}>Confirmă emailul</Button><Link to="/login">Mergi la autentificare</Link></AuthCard>;
}
