// Stands in for an editor with no bugs: it gives back exactly what it was given.
window.Redactor = (selector) => {
  const area = document.querySelector(selector);
  const button = document.createElement('button');
  button.className = 'rx-button';
  button.dataset.name = 'source';
  area.after(button);
  return { getContent: () => area.value, destroy: () => button.remove() };
};
