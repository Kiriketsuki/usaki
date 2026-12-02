const artwork = import.meta.glob<string>('./icons/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default'
});

const templates = new Map<string, SVGSVGElement>();

export function icon(name: string, size = 12): SVGSVGElement {
  let template = templates.get(name);
  if (!template) {
    const source = artwork['./icons/' + name + '.svg'];
    if (!source) throw new Error('Missing icon ' + name);
    const container = document.createElement('template');
    container.innerHTML = source;
    template = container.content.querySelector('svg')!;
    template.setAttribute('aria-hidden', 'true');
    templates.set(name, template);
  }
  const node = template.cloneNode(true) as SVGSVGElement;
  node.setAttribute('width', String(size));
  node.setAttribute('height', String(size));
  return node;
}
