export function createMessage(sender, text) {
  const item = document.createElement('li');
  const label = document.createElement('strong');
  const body = document.createElement('p');

  label.textContent = sender;
  body.textContent = text;
  item.append(label, body);

  return item;
}
