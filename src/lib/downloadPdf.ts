import { API_URL } from '@/lib/config';

export async function downloadAuthenticatedPdf(path: string, filename: string) {
  let token = '';
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('smarterp_auth');
      if (raw) token = JSON.parse(raw)?.token || '';
    } catch {
      // ignore
    }
  }

  const res = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => 'Download failed');
    throw new Error(errText || `Failed to download (${res.status})`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
