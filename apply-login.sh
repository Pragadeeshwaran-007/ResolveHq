cd client || exit 1
cp src/App.tsx src/App.tsx.bak
sed -i '/^function Login/,$d' src/App.tsx
grep -q "import Login" src/App.tsx || sed -i "1i import Login from './Login';" src/App.tsx
grep -q 'login-art' src/index.css || cat >> src/index.css <<'CSS'

.login-art { background: radial-gradient(40rem 30rem at 90% 10%, #4f46e5aa, transparent 70%), radial-gradient(35rem 30rem at 0% 100%, #14b8a6aa, transparent 70%), #0f2a33; }
.step { animation: rise .6s cubic-bezier(.22,1,.36,1) backwards; transition: transform .25s, background-color .25s; }
.step:hover { transform: translateX(8px); background: rgb(255 255 255 / .18); }
CSS
