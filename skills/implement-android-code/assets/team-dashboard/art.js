const shapes = {
  award:'<path d="M5 3h14l-5 8h-4zM10 3l3 5"/> <circle cx="12" cy="15.5" r="6"/><path d="m12 13 .8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z" fill="currentColor" stroke-width=".8"/>',
  pull:'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v10M18 17V9a4 4 0 0 0-4-4h-3m3-3-3 3 3 3"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  remove:'<path d="M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  fit:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><rect x="8" y="9" width="8" height="6" rx="1"/>',
  expand:'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/>',
  arrange:'<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="15" width="6" height="6" rx="1.5"/><rect x="15" y="9" width="6" height="6" rx="1.5"/><path d="M9 6h3v12H9m3-6h3"/>',
  answer:'<path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/><path d="M10 9a2 2 0 1 1 3.2 1.6C12.4 11.2 12 11 12 12M12 15h.01"/>',
  run:'<circle cx="12" cy="12" r="8.6" stroke-dasharray="31 5 5 5 4 4" transform="rotate(-75 12 12)"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  stop:'<circle cx="12" cy="12" r="9"/><path d="M10 9v6m4-6v6" stroke-width="2.4"/>',
  ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16 9"/>',
  check:'<path d="m5 12 4.5 4.5L19 7" stroke-width="2.1"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  bulb:'<path d="M9 17c0-3-4-4-4-9a7.1 7.1 0 0 1 14 0c0 5-4 6-4 9zM10 21h4M12 17v-6m-2-2 2 2 2-2"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star:'<path fill="currentColor" d="m12 2 3.1 6.4 7 .9-5.1 5 1.2 7L12 18l-6.2 3.3 1.2-7-5.1-5 7-.9z" stroke-width="1"/>',
  outline:'<path d="m12 2 3.1 6.4 7 .9-5.1 5 1.2 7L12 18l-6.2 3.3 1.2-7-5.1-5 7-.9z" stroke-width="1.7"/>',
  play:'<path d="M7 4.5v15L20 12z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  rev:'<path d="m18 6-9 6 9 6z" fill="currentColor"/><path d="M5 5v14"/>',
  next:'<path d="m6 6 9 6-9 6z" fill="currentColor"/><path d="M19 5v14"/>',
  team:'<circle cx="9" cy="8" r="3.3"/><path d="M2.5 20v-1.6a5.6 5.6 0 0 1 5.6-5.5h2a5.6 5.6 0 0 1 5.5 5.5V20M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3.5 5v1"/>',
  loop:'<path d="M3 10a9 9 0 1 1 2.8 8.7M3 4v6h6"/>',
  app:'<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/>',
  battery:'<rect x="2" y="7" width="18" height="10" rx="2"/><path stroke-width="5" d="M6.5 12h9"/><path d="M22 11v2"/>',
  wifi:'<path d="M2 9a16 16 0 0 1 20 0M5 13a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0M12 20h.1"/>',
  lib:'<path d="M4 4v16M9 4v16M14 5l5 14" stroke-width="2.5"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  goal:'<path d="M5 21V4c4-4 10 4 15 0v10c-5 4-11-4-15 0"/>',
  open:'<circle cx="12" cy="12" r="8" stroke-dasharray="3 4"/>',
  link:'<path d="m9 15 6-6m-4-2 3-3a4.25 4.25 0 0 1 6 6l-3 3m-4 4-3 3a4.25 4.25 0 0 1-6-6l3-3"/>'
};
export const ico = name => `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;
Object.assign(shapes,{
  inbox:'<path d="M4 13 7 4h10l4 9v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l4-9M3 13h5l2 3h4l2-3h5"/><path d="m10 9 1.5 1.5L15 7" />',
  boards:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 8v7m4-7v4m4-4v8"/>',
  branches:'<rect x="3" y="3" width="6" height="6" rx="1.6"/><rect x="15" y="15" width="6" height="6" rx="1.6"/><path d="M6 9v6a3 3 0 0 0 3 3h6M9 6h6a3 3 0 0 1 3 3v2"/>',
  recent:'<path d="M3 11a9 9 0 1 1 2.2 7M3 5v6h6"/><path d="M12 7v5l3 2"/>',
  funnel:'<path d="M4 6h16M7 12h10M10 18h4" stroke-width="2.1"/>',
  sleep:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/><path d="M17 3v6m-3-3h6"/>'
});
export const icon=k=>ico(({answers:"inbox",people:"team",board:"boards",flow:"branches",time:"recent",ask:"answer",work:"run",queue:"time",unknown:"open",answered:"check",block:"stop",done:"ok",next:"arrow",cat:"funnel",accept:"check"})[k]||k);

const botArt = {
  cat:["M7 4h3v3h5V4h3v3h2v3h2v7h-3v3H5v-3H2v-7h2V7h3Z","M7 11h3v4H7zm7 0h3v4h-3Z"],
  sleep:["M5 4h14v3h2v3h2v6h-3v3h-4v2h-3v-4h-2v4H8v-2H4v-3H1v-6h2V7h2Z","M5 9h5v5H5zm9 0h5v5h-5Z"],
  test:["M10 2h4v3h-1v2h6v2h2v2h2v6h-3v3H4v-3H1v-6h2V9h2V7h6V5h-1Z","M6 11h4v4H6zm8 0h4v4h-4Zm-4 6h4v1h-4Z"],
  ci:["M5 4h3v3h8V4h3v3h2v10h-3v3h-3v-3H9v3H6v-3H3V7h2Z","M6 10h12v4H6Z"],
  review:["M7 3h10v2h3v4h2v8h-4v2h-3v2H9v-2H6v-2H2V9h2V5h3Z","M5 10h5v3H5zm9 0h5v3h-5Zm-4 5h4v2h-4Z"],
  dl:["M6 5h3V3h6v2h3v4h3v2h2v5h-3v3H4v-3H1v-5h2V9h3Z","M6 11h3v4H6zm9 0h3v4h-3Z"],
  fix:["M3 4h3v2h3v2h6V6h3V4h3v13h-2v3H5v-3H3Z","M6 11h3v3H6zm9 0h3v3h-3Zm-5 4h4v2h-4Z"]
};

export function avatar(index) {
  const name = Object.keys(botArt)[index % 7];
  const art = botArt[name];
  const color = ["iris", "sea", "berry", "sky", "amber", "sage", "cyan"][index % 7];
  return `<span class="agent ${color}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"
    shape-rendering="crispEdges"><path d="${art[0]}"/><path class="eyes" d="${art[1]}"/>
    ${name === "ci" ? '<path d="M8 11h2v2H8zm6 0h2v2h-2Z"/>' : ""}</svg></span>`;
}

const tracks = [
  {title:"Маяк",episode:"Эпизод 14",fav:true, bg:"#254077", ink:"#8ed5d2", art:'<circle cx="31" cy="31" r="21" fill="#ffb36b"/><path d="M0 49 25 36 50 51 77 29 100 48V100H0Z" fill="#5a89bd"/><path d="M0 71 30 55 74 61 100 51V100H0Z" fill="currentColor"/><path d="M0 82Q25 65 54 80T100 72V100H0Z" fill="#133768"/><path d="m62 78 4-43h8l6 43z" fill="#ffedd1"/><path d="m64 32 6-8 7 8v6H64ZM65 49h10l1 7H64Z" fill="#fe7651"/>'},
  {title:"Частоты",episode:"Эпизод 8",fav:false,bg:"#ed8f63",ink:"#40224c",art:'<circle cx="93" cy="9" r="37" fill="#fecf7c"/><circle cx="10" cy="89" r="35" fill="#e44f47"/><g stroke="currentColor" stroke-width="5" fill="none"><path d="M-5 54Q31-4 51 57T108 36M-5 64Q31 6 51 67T108 46M-5 44Q31-14 51 47T108 26M-5 34Q31-24 51 37T108 16"/></g>'},
  {title:"Космос",episode:"Эпизод 31",fav:true,bg:"#4b3689",ink:"#eda7e2",art:'<circle cx="52" cy="52" r="29" fill="#9e8afa"/><circle cx="44" cy="44" r="25" fill="#c6a9ff"/><ellipse cx="50" cy="50" rx="50" ry="12" fill="none" stroke="currentColor" stroke-width="4" transform="rotate(-26 50 50)"/><g fill="#fff3cd"><circle cx="18" cy="24" r="4"/><circle cx="81" cy="78" r="2"/><circle cx="25" cy="85" r="2"/><path d="m78 7 3 8 8 2-8 2-3 8-2-8-8-2 8-2Z"/></g>'},
  {title:"Тишина",episode:"Эпизод 19",fav:false,bg:"#195e53",ink:"#8dd1a6",art:'<circle cx="70" cy="30" r="18" fill="#ffd7a4"/><path d="M0 25 55 86 82 64 100 46V100H0" fill="#3ba87a"/><path d="M0 51 42 79 75 54 100 71V100H0" fill="currentColor"/><path d="m27 25-16 35h7l-9 19h37l-9-19h7zM61 49 48 88h28Z" fill="#0b443d"/>'}
];
const album = i => `<span class="album" aria-hidden="true"><svg viewBox="0 0 100 100" style="color:${tracks[i].ink}"><rect width="100" height="100" fill="${tracks[i].bg}"/>${tracks[i].art}</svg></span>`;
const filter = n => `<span class="filter-line"><span class="${n===1?"on":""}">Все</span><span class="${n===0?"on":""}">Избранное</span></span>`;
const podcast = (i,big=false) => `<span class="podcast">${album(i)}<span class="track-label">${tracks[i].title}${big?`<small>${tracks[i].episode}</small>`:""}</span>${tracks[i].fav?ico("star"):ico("outline")}</span>`;
const wave = () => `<span class="soundline" aria-hidden="true">${[33,46,21,76,37,48,88,45,63,29,39,54,94,58,79,34,61,23,49,66,42,90,66,24,44,72,48,30,62,21].map((n,i)=>`<i class="${i<22?"played":""}" style="height:${n}%"></i>`).join("")}</span>`;
export function phone(id,n){
  const catalog=`<div class="mobile-app"><div class="title">Подкасты</div>${filter(n)}${(n?[1,0,2,3]:[0,2]).map(i=>podcast(i,true)).join("")}</div><div class="mini-nav">${ico("lib")}${ico("search")}${ico("down")}</div>`;
  const player=`<div class="mobile-app player"><div class="muted small">Таймер сработал</div>${album(2)}<div><div class="now-playing">Космос</div><div class="small muted">${n?"Играет до конца":"На паузе"}</div></div>${wave()}<div class="time-readout"><span>20:00</span><span>27:00</span></div><div class="row ctrl">${ico("rev")}<span class="play-circle">${ico(n?"pause":"play")}</span>${ico("next")}</div></div>`;
  return `<div class="device-stage ${id==="cat"?"":"night"}" role="img" aria-label="Пример экрана"><div class="device"><div class="phone-top"><span>14:30</span><span class="pinhole"></span><span class="row">${ico("wifi")}${ico("battery")}</span></div>${id==="cat"?catalog:player}<div class="swipe"></div></div></div>`;
}
