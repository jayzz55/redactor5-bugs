// A correct editor whose formatting differs: line breaks between blocks and an added class.
window.Redactor = (selector) => {
  const area = document.querySelector(selector);
  const button = document.createElement('button');
  button.className = 'rx-button';
  button.dataset.name = 'source';
  area.after(button);
  const reformat = (html) => html
    .replace(/<(\/?)(p|div|ul|ol|li|dl|dt|dd|table|tbody|tr|blockquote|figure|main|header)(?=[\s>])/g, '\n<$1$2')
    .replace(/<p>/g, '<p class="text">');
  return { getContent: () => reformat(area.value), destroy: () => button.remove() };
};
