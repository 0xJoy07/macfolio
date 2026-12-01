// Map horizontal strips of the window into its dock icon. Adjacent strips
// share their animated edges so the sheet bends continuously as it folds.
export function foldWindow(source: HTMLElement, app: string, opening: boolean) {
  const desktop = source.closest<HTMLElement>(".desktop");
  if (!desktop || typeof source.animate !== "function") return;
  const rect = source.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const button = Array.from(desktop.querySelectorAll<HTMLElement>("[data-app]"))
    .find(el => el.dataset.app === app);
  const dock = button?.getBoundingClientRect();
  const targetX = dock ? dock.left + dock.width / 2 : innerWidth / 2;
  const targetY = dock ? dock.top + dock.height / 2 : innerHeight - 30;
  const layer = document.createElement("div");
  layer.className = "foldLayer";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const template = source.cloneNode(true) as HTMLElement;
  template.removeAttribute("aria-label");
  template.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));
  template.querySelectorAll("iframe, object, embed, video").forEach(el => {
    const tile = document.createElement("div");
    tile.className = "foldPreview";
    tile.textContent = app;
    el.replaceWith(tile);
  });
  Object.assign(template.style, {width:rect.width+"px", height:rect.height+"px", margin:"0", transform:"none", opacity:"1", visibility:"visible", boxShadow:"none"});
  const count = 16, height = rect.height/count;
  const animations: Animation[] = [];
  for (let i=0; i<count; i++) {
    const strip = document.createElement("div");
    strip.className = "foldStrip";
    Object.assign(strip.style,{width:rect.width+"px",height:(height+.65)+"px",left:rect.left+"px",top:(rect.top+i*height)+"px"});
    const copy = template.cloneNode(true) as HTMLElement;
    copy.style.marginTop = -i*height+"px";
    strip.append(copy);
    layer.append(strip);
    const frames: Keyframe[] = [];
    const fraction = (i+.5)/count;
    for (let step=0;step<=14;step++) {
      const t = step/14;
      const pinch = Math.min(1, Math.max(0,t*(1.26+fraction*.82) - (1-fraction)*.18));
      const eased = pinch*pinch*(3-2*pinch);
      const scaleX = 1 - .985*eased;
      const x = (targetX-rect.left-rect.width/2)*eased;
      const advance = t*t*(3-2*t);
      const edge = (f:number) => rect.top+rect.height*f+(targetY+f*2-rect.top-rect.height*f)*advance;
      const y = edge(i/count)-(rect.top+i*height);
      const sy = (edge((i+1)/count)-edge(i/count))/height;
      frames.push({transform:"translate("+x+"px,"+y+"px) scale("+scaleX+","+sy+")",opacity:t>.93 ? 0 : 1});
    }
    animations.push(strip.animate(opening ? frames.reverse() : frames, {duration:opening?360:460,fill:"both",easing:"ease-in-out"}));
  }
  desktop.append(layer);
  const previous = source.style.visibility;
  source.style.visibility = "hidden";
  let disposed = false;
  function finish() {
    if (disposed) return;
    disposed = true;
    animations.forEach(a=>a.cancel());
    layer.remove();
    source.style.visibility = previous;
  }
  Promise.all(animations.map(a=>a.finished)).then(finish,finish);
  return finish;
}
