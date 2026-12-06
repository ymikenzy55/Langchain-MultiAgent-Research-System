export function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    return (process.env as Record<string, string | undefined>).NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  }
  return 'http://localhost:5000';
}
