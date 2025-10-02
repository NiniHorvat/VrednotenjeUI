import { getToken } from './auth';


export async function fetchMe() {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch('http://localhost:5000/me', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Not authenticated');
  return res.json();
}
