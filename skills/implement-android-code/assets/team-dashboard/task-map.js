// Coordinates are in board units. Card centres and ports share the SVG's coordinate system.
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const mean = values => values.reduce((sum, n) => sum + n, 0) / values.length;

export function layout(links, width, height) {
  // Work backwards from destinations. A short branch joins its target in the
  // adjacent layer instead of wrapping around all the preceding layers.
  const next = new Map();
  for (const {from, to} of links) {
    if (!next.has(from)) next.set(from, new Set());
    if (!next.has(to)) next.set(to, new Set());
    next.get(from).add(to);
  }
  const remaining = new Set(next.keys());
  const rows = [];
  while (remaining.size) {
    const row = [...remaining].filter(id => ![...next.get(id)].some(n => remaining.has(n)));
    // Context links can form a cycle. Break only the layout tie, keep every link.
    if (!row.length) row.push(remaining.values().next().value);
    rows.push(row);
    for (const id of row) remaining.delete(id);
  }

  const breadth = Math.max(...rows.map(row => row.length));
  const compact = width < 510;
  const dense = height < rows.length * 150;
  const w = compact ? clamp((width - 72) / 2, 146, 204) : 232;
  const h = dense ? 94 : 112;
  const colGap = compact ? 38 : clamp(width * .115, 82, 166);
  const rowGap = dense ? clamp(height * .11, 48, 64) : clamp(height * .14, compact ? 56 : 72, 128);
  const score = (cols, lines) => Math.min(
    width / (w * cols + colGap * (cols - 1)),
    height / (h * lines + rowGap * (lines - 1)));
  const wide = score(rows.length, breadth);
  const horizontal = wide > score(breadth, rows.length) || (wide >= 1 && width > height*1.1);
  const positions = new Map();
  const lanes = new Map();
  rows.forEach((row, i) => {
    const target = id => {
      const known = [...next.get(id)].filter(n => lanes.has(n));
      return known.length ? mean(known.map(n => lanes.get(n))) : 0;
    };
    row.sort((a,b) => target(a) - target(b));
    row.forEach((id,j) => {
      const across = row.length === 1 ? target(id) : j - (row.length - 1) / 2;
      const along = rows.length - 1 - i;
      const x = (horizontal ? along : across) * (w + colGap);
      const y = (horizontal ? across : along) * (h + rowGap);
      lanes.set(id, across);
      positions.set(id, {x,y});
    });
  });
  return {positions, horizontal, w, h};
}

const project = (point, vertical) => vertical ? [point.y,point.x] : [point.x,point.y];
const point = (a,b,vertical) => vertical ? [b,a] : [a,b];

function rounded(points) {
  let d = `M${points[0]}`;
  for (let i=1; i < points.length - 1; i++) {
    const [x,y] = points[i];
    const [prev,next] = [points[i-1],points[i+1]];
    const radius = Math.min(17, Math.hypot(prev[0]-x,prev[1]-y)/2, Math.hypot(next[0]-x,next[1]-y)/2);
    const bend = ([a,b]) => [x + Math.sign(a-x)*radius, y + Math.sign(b-y)*radius];
    d += ` L${bend(prev)} Q${x},${y} ${bend(next)}`;
  }
  return d + ` L${points.at(-1)}`;
}

// Use a smooth curve in open space. For long links take the nearest free
// channel between cards, using their actual bounds rather than the viewport.
function connector(edge, board, routes) {
  const {start, end, vertical, sign} = edge;
  const [a,b] = start.port, [c,d] = end.port;
  const xy = (u,v) => point(u,v,vertical);
  const middle = (a+c)/2;
  const along = (vertical ? board.h : board.w)/2;
  const across = (vertical ? board.w : board.h)/2;
  const boxes = [];
  for (const [id,pos] of board.positions) {
    if (id === start.id || id === end.id) continue;
    const [x,y] = project(pos,vertical);
    if (x + along > Math.min(a,c) && x - along < Math.max(a,c)) boxes.push(y);
  }
  const blocked = boxes.some(y => y + across + 10 > Math.min(b,d) && y - across - 10 < Math.max(b,d));
  if (!blocked) return `M${xy(a,b)} C${xy(middle,b)} ${xy(middle,d)} ${xy(c,d)}`;

  // Parallel links may have the same endpoints but represent distinct relations.
  const channels = [b,d,(b+d)/2];
  for (const y of boxes) {
    for (const pad of [12,26,40]) channels.push(y-across-pad,y+across+pad);
  }
  const low = Math.min(a,c), high = Math.max(a,c);
  const occupied = routes.filter(r => r.vertical === vertical && r.high > low && r.low < high);
  const free = channels.filter(lane => boxes.every(y => Math.abs(y-lane) >= across+10));
  const cost = lane => {
    const shared = occupied.some(r => Math.abs(lane-r.lane) < 11);
    return Math.abs(lane-b) + Math.abs(lane-d) + (shared ? 1000 : 0);
  };
  const lane = free.sort((p,q) => cost(p) - cost(q))[0];
  routes.push({vertical,low,high,lane});
  const turn = sign * Math.min(32, Math.abs(c-a)/3);
  return rounded([xy(a,b),xy(a+turn,b),xy(a+turn,lane),xy(c-turn,lane),xy(c-turn,d),xy(c,d)]);
}

export function connections(board, links) {
  const sides = new Map();
  const {positions, w, h} = board;
  function anchor(id, vertical, sign, destination) {
    const [a,b] = project(positions.get(id),vertical);
    const edge = a + sign * (vertical ? h : w)/2;
    const key = `${id}:${vertical}:${sign}`;
    const anchor = {id, order:project(destination,vertical)[1], edge, b, span:vertical ? w : h};
    if (!sides.has(key)) sides.set(key,[]);
    sides.get(key).push(anchor);
    return anchor;
  }

  const edges = links.map(link => {
    const a = positions.get(link.from), b = positions.get(link.to);
    const dx = Math.abs(b.x-a.x), dy = Math.abs(b.y-a.y);
    const vertical = dx < w + 12 || (!board.horizontal && dy >= h + 12);
    const sign = Math.sign(vertical ? b.y-a.y : b.x-a.x) || 1;
    return {
      start:anchor(link.from,vertical,sign,b), end:anchor(link.to,vertical,-sign,a),
      vertical, sign, link,
    };
  });

  // Preserve endpoint order so branches converge without crossing at the card.
  for (const anchors of sides.values()) {
    anchors.sort((a,b) => a.order - b.order);
    anchors.forEach((anchor,i) => {
      const step = Math.min(44, (anchor.span - 24)/anchors.length);
      anchor.port = [anchor.edge, anchor.b + (i - (anchors.length-1)/2) * step];
    });
  }
  const routes = [];
  return edges.map(edge => {
    const {start,end,vertical,sign,link} = edge;
    const [a,b] = end.port;
    const arrow = [-4,4].map(v => point(a - sign*9, b+v, vertical));
    return {link, path:connector(edge,board,routes), from:point(...start.port,vertical),
      to:point(a,b,vertical), arrow};
  });
}

export const types = {
  "relates to": "related", "blocks": "blocking", "fixes": "fix", "investigates": "research",
};

function draw(canvas, board, links, selected) {
  canvas.querySelector(".edges").innerHTML = connections(board,links).map(({link,path,from,to,arrow}) => {
    const active = selected === link.from || selected === link.to;
    const dot = ([x,y]) => `<circle cx="${x}" cy="${y}" r="3.6"/>`;
    const target = link.type === "relates to" ? dot(to) : `<polygon points="${to} ${arrow.join(" ")}"/>`;
    return `<g class="${types[link.type]} ${active ? "current" : ""}">
      <path d="${path}"/>${dot(from)}${target}</g>`;
  }).join("");
}

// View and manual positions belong to this tab. Changing a task's status
// or selecting another card should not disturb the current arrangement.
export class TaskMap {
  observer = new ResizeObserver(() => this.resize());

  mount(main, links, selected) {
    this.observer.disconnect();
    this.canvas = main.querySelector(".map-viewport");
    if (!this.canvas) {
      this.expanded = false;
      this.cards = this.world = this.panel = null;
      delete main.dataset.expanded;
      return;
    }
    const key = JSON.stringify(links.map(l => [l.from, l.to, l.type]).sort());
    if (key !== this.key) {
      this.key = key;
      this.board = null;
      this.moved = false;
    }
    this.main = main;
    this.selected = selected;
    this.links = links;
    this.panel = this.canvas.closest(".list-pane");
    this.world = this.canvas.querySelector(".map-world");
    this.cards = new Map([...this.canvas.querySelectorAll(".unit")].map(b => [b.dataset.id,b]));
    this.panel.querySelectorAll("[data-map]").forEach(b => {
      b.onclick = () => this.action(b.dataset.map);
    });
    this.bindGestures();
    this.canvas.onfocusin = e => {
      if (e.target.matches(".unit:focus-visible")) this.reveal(e.target.dataset.id);
    };
    this.canvas.onkeydown = e => {
      const keys = {"+":"plus", "=":"plus", "-":"minus", "0":"fit"};
      if (e.ctrlKey || e.metaKey || !Object.hasOwn(keys,e.key)) return;
      e.preventDefault();
      this.action(keys[e.key]);
    };
    this.resize(true);
    this.observer.observe(this.canvas);
  }

  resize(mount = false) {
    if (!this.canvas) return;
    const {clientWidth:width,clientHeight:height} = this.canvas;
    if (!width || !height) return;
    const changed = this.width !== width || this.height !== height;
    if (!changed && !mount && this.board) return;
    this.width = width;
    this.height = height;
    if (!this.board || (changed && !this.moved)) this.arrange();
    else {
      this.place();
      if (changed) this.fit();
      else this.paint();
    }
  }

  arrange() {
    this.board = layout(this.links, this.width - 36, Math.max(100,this.height - 98));
    this.moved = false;
    this.place();
    this.fit();
  }

  place() {
    const {w,h,positions} = this.board;
    this.world.style.setProperty("--card-w",w+"px");
    this.world.style.setProperty("--card-h",h+"px");
    this.world.classList.toggle("compact", w < 205);
    this.world.classList.toggle("dense", h < 100);
    this.panel.querySelector('[data-map="arrange"]').disabled = !this.moved;
    for (const [id,card] of this.cards) {
      const p = positions.get(id);
      card.style.transform = `translate(${p.x-w/2}px,${p.y-h/2}px)`;
    }
    draw(this.canvas,this.board,this.links,this.selected);
  }

  fit() {
    const {positions,w,h} = this.board;
    const xs = [...positions.values()].map(p => p.x), ys = [...positions.values()].map(p => p.y);
    const lines = this.world.querySelector(".edges").getBBox();
    const x = Math.min(Math.min(...xs)-w/2, lines.x);
    const y = Math.min(Math.min(...ys)-h/2, lines.y);
    const right = Math.max(Math.max(...xs)+w/2, lines.x+lines.width);
    const bottom = Math.max(Math.max(...ys)+h/2, lines.y+lines.height);
    const safe = Math.min(this.width/3, this.width < 510 ? 26 : 70);
    const available = Math.max(100, this.height - 76);
    this.scale = Math.min(1.2, (this.width-safe)/(right-x), (available-16)/(bottom-y));
    this.x = (this.width - (right+x)*this.scale) / 2;
    this.y = (available + 20 - (bottom+y)*this.scale) / 2;
    this.paint();
  }

  paint() {
    this.world.style.transform = `translate(${this.x}px,${this.y}px) scale(${this.scale})`;
    const pitch = clamp(22*this.scale,12,44);
    this.canvas.style.backgroundSize = `${pitch}px ${pitch}px`;
    this.canvas.style.backgroundPosition = `${this.x}px ${this.y}px`;
    const reset = this.panel.querySelector("[data-map=actual]");
    const percent = Math.round(100 * this.scale) + "%";
    reset.textContent = percent;
    reset.title = percent + " zoom. Reset to 100%";
    reset.setAttribute("aria-label", reset.title);
    this.panel.querySelector("[data-map=minus]").disabled = this.scale <= .2;
    this.panel.querySelector("[data-map=plus]").disabled = this.scale >= 2.5;
    this.panel.querySelector("[data-map=expand]").setAttribute("aria-pressed", String(!!this.expanded));
  }

  reveal(id) {
    if (!this.board || !this.canvas.clientWidth) return;
    const p = this.board.positions.get(id);
    if (!p) return;
    const x = this.x + p.x*this.scale, y = this.y + p.y*this.scale;
    const dx = this.board.w*this.scale/2, dy = this.board.h*this.scale/2;
    if (x-dx < 0 || x+dx > this.width || y-dy < 0 || y+dy > this.height-55) {
      this.x = this.width/2 - p.x*this.scale;
      this.y = (this.height-48)/2 - p.y*this.scale;
      this.paint();
    }
  }

  zoom(scale, x = this.width/2, y = (this.height-48)/2) {
    const s = clamp(scale,Math.min(.2,this.scale),2.5);
    this.x = x - (x-this.x)*s/this.scale;
    this.y = y - (y-this.y)*s/this.scale;
    this.scale = s;
    this.paint();
  }

  action(command) {
    if (command === "arrange") this.arrange();
    if (command === "fit") this.fit();
    if (command === "actual") this.zoom(1);
    if (command === "minus") this.zoom(this.scale/1.2);
    if (command === "plus") this.zoom(this.scale*1.2);
    if (command === "expand" || command === "close") {
      this.expanded = command === "expand" && !this.expanded;
      this.main.dataset.expanded = String(this.expanded);
      this.resize(true);
      if (!this.expanded) this.reveal(this.selected);
    }
  }

  bindGestures() {
    const canvas = this.canvas;
    const pointers = new Map();
    const distance = () => {
      const [a,b] = pointers.values();
      return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    };
    let drag, moved, span;
    canvas.onpointerdown = e => {
      if (e.button !== 0 || pointers.size >= 2) return;
      const card = e.target.closest(".unit");
      (card || canvas).setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,e);
      if (pointers.size === 2) {
        span = distance();
        moved = true;
        drag = null;
        return;
      }
      const node = card && this.board.positions.get(card.dataset.id);
      const {x,y} = node || this;
      drag = {node, x, y, startX:e.clientX, startY:e.clientY};
      moved = false;
    };
    canvas.onpointermove = e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId,e);
      if (pointers.size === 2) {
        const [a,b] = pointers.values(), rect = canvas.getBoundingClientRect();
        const next = distance();
        if (span && next) this.zoom(this.scale*next/span,
          (a.clientX+b.clientX)/2 - rect.left, (a.clientY+b.clientY)/2 - rect.top);
        span = next;
        return;
      }
      if (!drag) return;
      const dx = e.clientX-drag.startX, dy = e.clientY-drag.startY;
      if (!moved && Math.hypot(dx,dy) < 5) return;
      moved = true;
      canvas.classList.add("dragging");
      if (drag.node) {
        const x = drag.x+dx/this.scale, y = drag.y+dy/this.scale;
        const {positions,w,h} = this.board;
        for (const p of positions.values()) {
          if (p !== drag.node && Math.abs(x-p.x)<w+22 && Math.abs(y-p.y)<h+22) return;
        }
        Object.assign(drag.node,{x,y});
        this.moved = true;
        this.place();
      } else {
        this.x = drag.x + dx;
        this.y = drag.y + dy;
        this.paint();
      }
    };
    canvas.onpointerup = canvas.onpointercancel = e => {
      pointers.delete(e.pointerId);
      if (!pointers.size) canvas.classList.remove("dragging");
    };
    canvas.addEventListener("click", e => {
      if (moved && e.detail) e.stopPropagation();
    }, true);
    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      const bounds = canvas.getBoundingClientRect();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      this.zoom(this.scale * Math.exp(-delta*.0015), e.clientX-bounds.left, e.clientY-bounds.top);
    }, {passive:false});
  }
}
