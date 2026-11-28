export function createMessage(sender, text) {
  const item = document.createElement('li');
  const label = document.createElement('strong');
  const body = document.createElement('p');

  item.className = sender === 'You' ? 'chat-message chat-message--operator' : 'chat-message';
  label.textContent = sender;
  body.textContent = text;
  item.append(label, body);

  return item;
}
