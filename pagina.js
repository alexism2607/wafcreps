(function(){
  "use strict";
  const {productos,moneda,idioma,preciosDeEjemplo}=window.CARTA;
  const money=new Intl.NumberFormat(idioma,{style:"currency",currency:moneda,minimumFractionDigits:0,maximumFractionDigits:2});
  const get=id=>document.getElementById(id);
  const grid=get("products"),filters=get("filters"),dialog=get("detail");
  const create=(tag,cls,txt)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(txt!==undefined)el.textContent=txt;
    return el;
  };
  const referenceNote=preciosDeEjemplo?"Precios de ejemplo en "+moneda+".":"Precios en "+moneda+".";
  get("price-note").textContent=referenceNote;
  const hero=productos.find(p=>p.id==="waffle");
  if(hero)get("model-name").textContent=hero.nombre;
  let galleryIndex=-1,opener=null;
  const photos=[
    {img:"mesa-cenital",titulo:"La mesa desde arriba",alt:"Vista cenital de cuatro platos servidos con bebidas de colores.",pos:"50% 54%"},
    {img:"mesa",titulo:"Plato y bebidas",alt:"Plato con bocados crujientes y cuatro copas delante del logo de la cafetería.",pos:"50% 75%"},
    {img:"rollo",titulo:"Un crepe a la mesa",alt:"Crepe enrollado con una fila de copas al fondo.",pos:"53% 75%"},
    {img:"crepe",titulo:"El lado dulce",alt:"Cuenco de crepe con crema y chocolate.",pos:"50% 48%"},
    {img:"arroz",titulo:"Arroz servido",alt:"Porción de arroz con vegetales y salsas.",pos:"50% 55%"},
    {img:"pasta",titulo:"Pasta con vegetales",alt:"Plato de pasta salteada con salsas aparte.",pos:"50% 55%"},
    {img:"bebidas",titulo:"Bebidas de colores",alt:"Cuatro copas con rodajas de limón delante del logo.",pos:"50% 74%"},
    {img:"especial",titulo:"El plato especial",alt:"Detalle del arroz y los bocados crujientes en un plato blanco.",pos:"50% 83%"}
  ];
  function openDialog(){
    if(dialog.open)return;
    opener=document.activeElement;dialog.showModal();
    document.body.style.overflow="hidden";
    get("close-detail").focus({preventScroll:true});
  }
  function detail(img,alt,title,cat,desc,price,note){
    const image=get("detail-img");
    image.src=img;image.alt=alt;
    get("detail-title").textContent=title;
    get("detail-cat").textContent=cat;
    get("detail-desc").textContent=desc||"";
    get("detail-desc").hidden=!desc;
    get("detail-price").textContent=price||"";
    get("detail-note").textContent=note||"";
    dialog.querySelector(".gallery-controls").hidden=galleryIndex<0;
    openDialog();
  }
  function openProduct(item){
    galleryIndex=-1;
    detail(item.imagen,item.alt,item.nombre,item.categoria,item.descripcion,money.format(item.precio),referenceNote);
  }
  function select(category){
    filters.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.category===category)));
    const items=category==="Todo"?productos:productos.filter(p=>p.categoria===category);
    grid.replaceChildren();
    items.forEach(p=>{
      const button=create("button","product");
      button.type="button";button.setAttribute("aria-label","Ver "+p.nombre+", "+money.format(p.precio));
      const photo=create("div","product-photo"+(p.modelo?" model":""));
      const image=create("img");image.src=p.imagen;image.alt=p.alt;image.loading="lazy";
      image.style.objectPosition=p.posicion||"center";photo.append(image);
      const info=create("div","product-info"),bottom=create("div","product-bottom");
      info.append(create("span","category-label",p.categoria));
      bottom.append(create("span","product-name",p.nombre),create("span","price",money.format(p.precio)));
      info.append(bottom);button.append(photo,info);
      button.addEventListener("click",()=>openProduct(p));grid.append(button);
    });
    get("menu-status").textContent=items.length+" productos en "+category+".";
  }
  ["Todo",...new Set(productos.map(p=>p.categoria))].forEach(c=>{
    const b=create("button","",c);b.type="button";b.dataset.category=c;b.addEventListener("click",()=>select(c));filters.append(b);
  });
  select("Todo");
  function showPhoto(index){
    galleryIndex=(index+photos.length)%photos.length;
    const p=photos[galleryIndex];
    get("gallery-count").textContent=(galleryIndex+1)+" / "+photos.length;
    detail("assets/"+p.img+".jpg",p.alt,p.titulo,"Galería","","","");
  }
  photos.slice(0,3).forEach((p,i)=>{
    const button=create("button","gallery-tile");button.type="button";
    button.setAttribute("aria-label","Abrir foto: "+p.titulo);
    const img=create("img");img.src="assets/"+p.img+".jpg";img.alt=p.alt;img.loading="lazy";img.style.objectPosition=p.pos;
    button.append(img,create("span","",p.titulo));button.addEventListener("click",()=>showPhoto(i));get("gallery").append(button);
  });
  get("previous").onclick=()=>showPhoto(galleryIndex-1);
  get("next").onclick=()=>showPhoto(galleryIndex+1);
  get("close-detail").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener("keydown",e=>{
    if(galleryIndex<0)return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();showPhoto(galleryIndex+(e.key==="ArrowRight"?1:-1));}
  });
  dialog.addEventListener("close",()=>{document.body.style.overflow="";galleryIndex=-1;if(opener?.isConnected)opener.focus({preventScroll:true});});
  const navLinks=[...document.querySelectorAll("nav a")];
  const sections=navLinks.map(a=>document.querySelector(a.getAttribute("href")));
  function highlight(){
    let active=0;
    sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<=window.innerHeight*.34)active=i;});
    if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3)active=sections.length-1;
    navLinks.forEach((a,i)=>{a.classList.toggle("active",i===active);if(i===active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});
  }
  let pending=false;
  window.addEventListener("scroll",()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;highlight();});}},{passive:true});
  highlight();
})();