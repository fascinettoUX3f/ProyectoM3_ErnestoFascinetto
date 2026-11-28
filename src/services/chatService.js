export async function sendMessage(message) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || typeof data?.reply !== 'string') {
    throw new Error(data?.error || 'The communication channel is unavailable. Try again.');
  }

  return data.reply;
}
