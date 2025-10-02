export function getToken() {
  return localStorage.getItem('jwt');
}

export async function login(email, password) {
  const res = await fetch('http://localhost:5000/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, password })
  });
  return res.json();
}

export function googleLoginUrl() {
  return 'http://localhost:5000/auth/google';
}
