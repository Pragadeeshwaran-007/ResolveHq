import { useState } from 'react';
import { api, type User } from './api';

const steps = [['Open', 'You raise a request'], ['In Progress', 'An agent picks it up'], ['Resolved', 'You get your fix'], ['Closed', 'You rate the help']];

export default function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('requester@demo.com');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const { token, user } = await api(signup ? '/register' : '/login', Object.fromEntries(new FormData(e.currentTarget)));
      localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); onLogin(user);
    } catch (err) { setError((err as Error).message); }
  }
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <section className="login-art hidden flex-col justify-between p-14 text-white lg:flex">
        <div className="flex items-center gap-3 text-xl font-semibold">
          <img src="/icon-round.svg" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = '/favicon.svg'; }} alt="" className="h-10 w-10 rounded-xl" />
          ResolveHQ
        </div>
        <div>
          <h2 className="max-w-md text-4xl font-semibold leading-tight">Every request tracked from raised to resolved.</h2>
          <ol className="mt-10 max-w-sm space-y-3">
            {steps.map(([status, text], i) => (
              <li key={status} className="step flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-4 py-3" style={{ animationDelay: `${i * 0.18}s`, marginLeft: `${i * 1.5}rem` }}>
                <span>{text}</span><span className="chip ml-4" data-v={status}>{status}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-teal-100">Support desk for requesters, agents and team leads.</p>
      </section>

      <main className="flex items-center justify-center p-6">
        <form key={String(signup)} onSubmit={submit} className="fade w-full max-w-sm space-y-4">
          <div>
            <h1 className="text-3xl font-semibold">{signup ? 'Create your account' : 'Welcome back'}</h1>
            <p className="mt-1 text-slate-500">{signup ? 'Raise and track your support requests.' : 'Sign in to ResolveHQ.'}</p>
          </div>
          {signup && <label className="block font-medium">Full name<input className="field mt-1" name="name" required /></label>}
          <label className="block font-medium">Email<input className="field mt-1" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label className="block font-medium">Password<input className="field mt-1" name="password" type="password" minLength={6} defaultValue="demo123" required /></label>
          {error && <p className="rounded-md bg-red-50 p-2 text-red-700">{error}</p>}
          <button className="btn w-full !py-2.5">{signup ? 'Create account' : 'Sign in'}</button>
          {!signup && <div className="border-t border-slate-200 pt-4">
            <p className="mb-2 text-slate-500">Try a demo account</p>
            <div className="grid grid-cols-4 gap-2">
              {['requester', 'lead', 'agent', 'admin'].map(r => <button type="button" key={r} className={`btn-quiet !px-1 capitalize ${email === `${r}@demo.com` ? '!border-brand !bg-teal-50 text-brand' : ''}`} onClick={() => setEmail(`${r}@demo.com`)}>{r}</button>)}
            </div>
          </div>}
          <button type="button" className="cursor-pointer text-brand hover:underline" onClick={() => { setSignup(!signup); setError(''); }}>{signup ? 'I already have an account' : 'Create a requester account'}</button>
        </form>
      </main>
    </div>
  );
}
