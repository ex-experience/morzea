const P={
 '01':{
  num:'01',
  ritual:{en:'SOFTEN',ar:'التليين'},
  name:{en:'Moroccan Black Soap',ar:'الصابون البلدي المغربي'},
  sub:{en:'Beldi-style black soap ritual · 250g / 150g',ar:'صابون بلدي لطقس الحمّام · 250g / 150g'},
  price:110,
  sizes:['250g','150g'],
  microLot:true,
  available:true,
  img:'assets/img/morzea-soap-01.webp',
  fallback:'assets/img/product-soap.jpg',
  images:[
   'assets/img/morzea-soap-01.webp',
   'assets/img/morzea-soap-02.webp',
   'assets/img/morzea-soap-03.webp'
  ],
  accent:'#d10a62',
  desc:{
   en:'A rich black-soap ritual designed to prepare the skin for the Kessa step, with a dense sensorial texture and a deliberately slow bathing rhythm.',
   ar:'طقس صابون بلدي غني صُمم لتهيئة البشرة قبل خطوة الليفة، بملمس حسي كثيف وإيقاع استحمام متأنٍ.'
  },
  how:{
   en:'Warm the skin with steam or warm water. Apply a thin layer over damp body skin, avoiding face and sensitive areas. Rinse before exfoliating.',
   ar:'دفّئي البشرة بالبخار أو الماء الدافئ، ثم وزعي طبقة رقيقة على الجسم المبلل مع تجنب الوجه والمناطق الحساسة، واشطفي قبل التقشير.'
  },
  origin:{
   en:'Moroccan-origin product concept. Supplier, batch, manufacturer and ingredient documentation must be verified before commercial launch.',
   ar:'مفهوم منتج مغربي المنشأ. يجب توثيق المورد والدفعة والمصنع والمكونات قبل الإطلاق التجاري.'
  }
 },
 '02':{
  num:'02',
  ritual:{en:'REVEAL',ar:'الكشف'},
  name:{en:'Moroccan Kessa',ar:'الليفة المغربية'},
  sub:{en:'Premium exfoliating Kessa · 1 glove',ar:'ليفة كيسا مغربية فاخرة للتقشير · قطعة واحدة'},
  price:null,
  available:false,
  img:'assets/img/morzea-kessa-01.webp',
  fallback:'assets/img/product-kessa.jpg',
  images:[
   'assets/img/morzea-kessa-01.webp',
   'assets/img/morzea-kessa-02.webp',
   'assets/img/morzea-kessa-03.webp'
  ],
  accent:'#e66c1c',
  desc:{
   en:'A purpose-built exfoliating textile for the reveal step. The V2 concept gives the Kessa its own sculptural identity instead of treating it as a generic accessory.',
   ar:'نسيج تقشير صُمم خصيصًا لمرحلة الكشف. يمنح مفهوم V2 الليفة هوية نحتية مستقلة بدل التعامل معها كإكسسوار عام.'
  },
  how:{
   en:'After rinsing the black soap, use the damp Kessa on wet skin with long controlled strokes. Reduce pressure and frequency for sensitive skin.',
   ar:'بعد شطف الصابون، استخدمي الليفة المبللة على البشرة الرطبة بحركات طويلة ومتحكم بها، وخففي الضغط والتكرار للبشرة الحساسة.'
  },
  origin:{
   en:'Moroccan Kessa concept. Textile composition and place of manufacture must follow the approved production sample and supplier declaration.',
   ar:'مفهوم ليفة كيسا مغربية. يجب اعتماد خامة النسيج وبلد التصنيع من عينة الإنتاج ووثيقة المورد.'
  }
 },
 '03':{
  num:'03',
  ritual:{en:'NOURISH',ar:'التغذية'},
  name:{en:'Argan Facial Oil',ar:'زيت الأرجان للوجه'},
  sub:{en:'Facial argan oil · 30 ml',ar:'زيت أرجان للعناية بالبشرة · 30 مل'},
  price:null,
  available:false,
  img:'assets/img/morzea-argan-01.webp',
  fallback:'assets/img/product-argan.jpg',
  images:[
   'assets/img/morzea-argan-01.webp',
   'assets/img/morzea-argan-02.webp',
   'assets/img/morzea-argan-03.webp'
  ],
  accent:'#0c776c',
  desc:{
   en:'The closing ritual: a concentrated facial oil concept designed for a few drops pressed into clean, slightly damp skin.',
   ar:'الخطوة الختامية: مفهوم زيت مركز للبشرة يُستخدم ببضع قطرات تُضغط على بشرة نظيفة ورطبة قليلًا.'
  },
  how:{
   en:'Warm 2–4 drops between fingertips and press gently onto face and neck. Adjust to skin type and patch test before first use.',
   ar:'دفّئي 2–4 قطرات بين أطراف الأصابع واضغطي بلطف على الوجه والرقبة. عدلي الكمية حسب نوع البشرة واختبريه على منطقة صغيرة قبل أول استخدام.'
  },
  origin:{
   en:'Argan oil origin, purity, extraction method and any organic positioning require documentary proof before launch.',
   ar:'تتطلب ادعاءات منشأ زيت الأرجان ونقائه وطريقة استخلاصه وأي توصيف عضوي إثباتًا موثقًا قبل الإطلاق.'
  }
 }
};

const T={
 en:{
  lang:'العربية',
  shop:'Shop',
  ritual:'Ritual',
  origin:'Origin',
  heroK:'Founded in Saudi Arabia · Rooted in Morocco',
  heroT:'Beauty is not added.<br><em>It is revealed.</em>',
  heroL:'Three Moroccan essentials rebuilt as one precise, contemporary ritual.',
  shopBtn:'Shop the ritual',
  originBtn:'See the proof system',
  collectionK:'Opening collection',
  collectionT:'Three products. One reveal.',
  collectionN:'A deliberately narrow launch: preparation, exfoliation and nourishment. Every product earns its place.',
  add:'Add to bag',
  available:'Available',
  comingSoon:'Coming soon',
  size:'Size',
  quick:'Discover',
  ritualK:'The MORZÉA system',
  ritualT:'SOFTEN. REVEAL. NOURISH.',
  r1:'Prepare with warmth and the dense tactile richness of Moroccan black soap.',
  r2:'Controlled friction reveals what the first step has softened.',
  r3:'A few drops complete the ritual on clean, slightly damp skin.',
  originK:'MORZÉA Origin Passport',
  originT:'Origin is not decoration.<br>Origin is proof.',
  originP:'The brand is designed to connect each commercial batch to supplier, place, date, ingredient specification, available certification and quality documentation.',
  house:'Brand house',
  houseV:'Founded in Saudi Arabia',
  root:'Product root',
  rootV:'Moroccan ritual & sourcing',
  standard:'Standard',
  standardV:'No origin claim without evidence',
  newsletter:'Enter the private list',
  newsP:'Launch notes, ritual education and provenance stories. No noise.',
  email:'Email address',
  bag:'Your ritual bag',
  empty:'Your bag is empty.',
  subtotal:'Subtotal',
  checkout:'Checkout preview',
  saveBag:'Save bag / My account',
  cartPrivacy:'Online payment is not active yet.',
  prototype:'Commerce backend is not connected in this preview.',
  details:'Product detail',
  how:'How to use',
  proof:'Origin & verification',
  care:'Care & launch note',
  careText:'External-use prototype. Final warnings, INCI/material composition, organic certification, origin documentation and SFDA-required labeling must be approved before commercial sale.',
  added:'Added to bag',
  gallery:'View gallery',
  productViews:'3 cinematic views',
  packshot:'Packshot',
  detail:'Detail',
  usage:'Ritual usage',
  collectionShotK:'THE COMPLETE RITUAL',
  collectionShotT:'Three essentials.<br><em>One house.</em>',
  collectionShotP:'MORZÉA brings SOFTEN, REVEAL and NOURISH into one deliberately edited Moroccan ritual.',
  privateList:'PRIVATE LIST',
  nourishStep:'03 / NOURISH',
  nourishHeroTitle:'A few drops.<br><em>A deliberate finish.</em>',
  nourishHeroP:'The final MORZÉA gesture: argan facial oil, applied slowly to clean skin as light, texture and contact complete the ritual.',
  nourishContactK:'01 / CONTACT',
  nourishContactT:'Oil meets skin.',
  nourishFinalTouch:'THE FINAL TOUCH',
  nourishManifestoT:'Nourishment,<br><em>made visible.</em>',
  nourishManifestoP:'The closing MORZÉA ritual is designed around a small, controlled application of argan oil to clean skin—expressed through texture, golden light and direct contact.',
  nourishTextureK:'TEXTURE',
  nourishTextureV:'Silken oil',
  nourishRitualK:'RITUAL',
  nourishRitualV:'2–4 drops',
  nourishFinishK:'FINISH',
  nourishFinishV:'Soft luminosity',
  nourishCTA:'DISCOVER ARGAN OIL',
  nourishRitualFrameK:'02 / RITUAL',
  nourishRitualFrameT:'The measured gesture.',
  nourishObjectK:'03 / OBJECT',
  nourishObjectT:'MORZÉA Argan Facial Oil.',
  nourishClosing:'DOCUMENTED ORIGIN · CONTROLLED APPLICATION · DELIBERATE FINISH',
  footerAbout:'A Saudi-founded beauty house rooted in Moroccan ritual. Beauty is not added. It is revealed.',
  footerRitual:'RITUAL',
  footerSoften:'01 / SOFTEN',
  footerReveal:'02 / REVEAL',
  footerNourish:'03 / NOURISH',
  footerHouse:'HOUSE',
  footerOriginPassport:'Origin Passport',
  footerTheRitual:'The Ritual',
  footerJournal:'Journal · Coming soon',
  footerCare:'CLIENT CARE',
  footerShipping:'Shipping',
  footerReturns:'Returns',
  footerContact:'Contact',
  footerPrivacy:'Privacy',
  footerTerms:'Terms',
  footerCopyright:'© 2026 MORZÉA™',
  footerStatus:'Product claims remain subject to final supplier and regulatory documentation'
 },
 ar:{
  lang:'EN',
  shop:'المتجر',
  ritual:'الطقس',
  origin:'الأصل',
  heroK:'تأسست في السعودية · جذورها في المغرب',
  heroT:'الجمال لا نضيفه.<br><em>نكشفه.</em>',
  heroL:'ثلاثة أساسيات مغربية أُعيد بناؤها كطقس واحد دقيق ومعاصر.',
  shopBtn:'تسوّق الطقس',
  originBtn:'اكتشف نظام الإثبات',
  collectionK:'مجموعة الإطلاق',
  collectionT:'ثلاثة منتجات. كشف واحد.',
  collectionN:'إطلاق محدود عن قصد: تهيئة وتقشير وتغذية. كل منتج يستحق مكانه.',
  add:'أضف إلى الحقيبة',
  quick:'اكتشف',
  available:'متوفر',
  comingSoon:'قريبًا',
  size:'الحجم',
  ritualK:'نظام MORZÉA',
  ritualT:'تليين. كشف. تغذية.',
  r1:'تهيئة بالدفء والملمس الكثيف للصابون البلدي المغربي.',
  r2:'تقشير بحركات مضبوطة يكشف ما قامت الخطوة الأولى بتليينه.',
  r3:'بضع قطرات تكمل الطقس على بشرة نظيفة ورطبة قليلًا.',
  originK:'جواز منشأ MORZÉA',
  originT:'الأصل ليس ديكورًا.<br>الأصل هو الدليل.',
  originP:'صُممت العلامة لربط كل دفعة تجارية بالمورد والمكان والتاريخ ومواصفات المكونات والشهادات المتاحة ووثائق الجودة.',
  house:'دار العلامة',
  houseV:'تأسست في المملكة العربية السعودية',
  root:'جذر المنتج',
  rootV:'الطقس والتوريد المغربي',
  standard:'المعيار',
  standardV:'لا ادعاء منشأ بلا دليل',
  newsletter:'ادخل إلى القائمة الخاصة',
  newsP:'ملاحظات الإطلاق، تثقيف الطقوس وقصص المنشأ. بلا ضجيج.',
  email:'البريد الإلكتروني',
  bag:'حقيبة الطقس',
  empty:'الحقيبة فارغة.',
  subtotal:'الإجمالي',
  checkout:'معاينة الدفع',
  saveBag:'حفظ السلة / حسابي',
  cartPrivacy:'الدفع الإلكتروني غير مفعّل بعد.',
  prototype:'نظام التجارة غير متصل في هذه النسخة.',
  details:'تفاصيل المنتج',
  how:'طريقة الاستخدام',
  proof:'الأصل والتحقق',
  care:'العناية وملاحظة الإطلاق',
  careText:'نموذج للاستخدام الخارجي. يجب اعتماد التحذيرات وقائمة INCI/الخامة والاعتماد العضوي ووثائق المنشأ ومتطلبات SFDA قبل البيع التجاري.',
  added:'تمت الإضافة إلى الحقيبة',
  gallery:'عرض الصور',
  productViews:'3 صور سينمائية',
  packshot:'العبوة',
  detail:'التفاصيل',
  usage:'طريقة الاستخدام',
  collectionShotK:'الطقس الكامل',
  collectionShotT:'ثلاثة أساسيات.<br><em>دار واحدة.</em>',
  collectionShotP:'تجمع MORZÉA بين التليين والكشف والتغذية في طقس مغربي واحد منتقى بعناية.',
  privateList:'القائمة الخاصة',
  nourishStep:'03 / التغذية',
  nourishHeroTitle:'بضع قطرات.<br><em>لمسة ختامية مدروسة.</em>',
  nourishHeroP:'اللمسة الختامية في MORZÉA: زيت أرجان للوجه يُطبّق بهدوء على بشرة نظيفة، لتكتمل التجربة بالملمس والضوء والتلامس.',
  nourishContactK:'01 / التلامس',
  nourishContactT:'يلامس الزيت البشرة.',
  nourishFinalTouch:'اللمسة الأخيرة',
  nourishManifestoT:'تغذية،<br><em>تظهر أثرها.</em>',
  nourishManifestoP:'تقوم الخطوة الختامية في طقس MORZÉA على كمية صغيرة ومضبوطة من زيت الأرجان على بشرة نظيفة، ضمن تجربة تبرز الملمس والضوء والتلامس المباشر.',
  nourishTextureK:'الملمس',
  nourishTextureV:'زيت حريري',
  nourishRitualK:'الطقس',
  nourishRitualV:'2–4 قطرات',
  nourishFinishK:'اللمسة النهائية',
  nourishFinishV:'إشراقة ناعمة',
  nourishCTA:'اكتشف زيت الأرجان',
  nourishRitualFrameK:'02 / الطقس',
  nourishRitualFrameT:'حركة محسوبة.',
  nourishObjectK:'03 / المنتج',
  nourishObjectT:'زيت الأرجان للوجه من MORZÉA.',
  nourishClosing:'منشأ موثق · تطبيق مضبوط · لمسة ختامية مدروسة',
  footerAbout:'دار جمال سعودية التأسيس، متجذرة في الطقس المغربي. الجمال لا نضيفه، بل نكشفه.',
  footerRitual:'الطقس',
  footerSoften:'01 / التليين',
  footerReveal:'02 / الكشف',
  footerNourish:'03 / التغذية',
  footerHouse:'الدار',
  footerOriginPassport:'جواز المنشأ',
  footerTheRitual:'الطقس',
  footerJournal:'المجلة · قريبًا',
  footerCare:'خدمة العملاء',
  footerShipping:'الشحن',
  footerReturns:'الاسترجاع',
  footerContact:'خدمة العملاء',
  footerPrivacy:'الخصوصية',
  footerTerms:'الشروط',
  footerCopyright:'© 2026 MORZÉA™',
  footerStatus:'تظل ادعاءات المنتجات خاضعة للتوثيق النهائي من المورد والجهات التنظيمية'
 }
};

let lang=localStorage.getItem('morzea-lang')||'en',
    cart=JSON.parse(localStorage.getItem('morzea-cart')||'{}'),
    modalProductId=null,
    modalImageIndex=0,
    modalPreviousFocus=null;

const tr=k=>T[lang][k]||k;
const selectedSizes={'01':'250g'};
// Drop outdated cart entries without a size and unavailable products.
cart=Object.fromEntries(Object.entries(cart).filter(([key,q])=>/^01:(250g|150g)$/.test(key)&&Number.isInteger(q)&&q>0));
localStorage.setItem('morzea-cart',JSON.stringify(cart));
function sizePicker(p){
 if(!p.sizes)return '';
 return `<label class="catalog-size-label">${tr('size')} <select class="catalog-size-select" aria-label="${tr('size')}" data-size-for="${p.num}" onchange="selectSize('${p.num}',this.value)">${p.sizes.map(s=>`<option value="${s}" ${s===selectedSizes[p.num]?'selected':''}>${s}</option>`).join('')}</select></label>`;
}
function selectSize(id,size){
 if(!P[id]?.sizes?.includes(size))return;
 selectedSizes[id]=size;
 document.querySelectorAll(`[data-size-for="${id}"]`).forEach(el=>el.value=size);
}
const money=n=>lang==='ar'?`${n} ريال`:`${n} SAR`;

function imageError(el,fallback){
 el.onerror=null;
 el.src=fallback;
 el.classList.add('product-image-fallback');
}

function productImage(p,index=0){
 return p.images[index]||p.img||p.fallback;
}

function productAlt(p,index=0){
 const labels=lang==='ar'
  ?['صورة العبوة','صورة التفاصيل','صورة الاستخدام']
  :['packshot','detail view','ritual usage'];
 return `${p.name[lang]} — ${labels[index]||labels[0]}`;
}

function applyLang(){
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-t]').forEach(e=>e.innerHTML=tr(e.dataset.t));
 document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=tr(e.dataset.ph));
 document.querySelectorAll('.lang').forEach(e=>e.textContent=tr('lang'));
 renderProducts();
 renderCart();
}

function renderProducts(){
 const g=document.querySelector('#products');
 if(!g)return;

 g.innerHTML=Object.values(P).map(p=>{
  const thumbs=p.images.map((src,index)=>`
   <button
    type="button"
    class="product-filmstrip__thumb ${index===0?'is-active':''}"
    data-product-thumb="${p.num}"
    data-image-index="${index}"
    onclick="setProductImage('${p.num}',${index})"
    aria-label="${tr('gallery')} ${index+1}"
   >
    <img
     src="${src}"
     alt="${productAlt(p,index)}"
     width="1122"
     height="1402"
     loading="lazy"
     decoding="async"
     onerror="imageError(this,'${p.fallback}')"
    >
   </button>
  `).join('');

  return `
   <article
    class="card product-luxury-card"
    style="--accent:${p.accent}"
    data-product-card="${p.num}"
   >
    <div class="product-gallery-shell">
     <button
      type="button"
      class="product-main-stage"
      onclick="openProduct('${p.num}',getCardImageIndex('${p.num}'))"
      aria-label="${p.num} 01 / 03 · ${tr('gallery')}: ${p.name[lang]}"
     >
      <span class="num">${p.num}</span>

      <img
       class="product-card-main"
       data-product-main="${p.num}"
       src="${productImage(p,0)}"
       alt="${productAlt(p,0)}"
       width="1122"
       height="1402"
       loading="lazy"
       decoding="async"
       onerror="imageError(this,'${p.fallback}')"
      >

      <span
       class="product-frame-count"
       data-product-count="${p.num}"
      >01 / 03</span>
     </button>

     <div class="product-filmstrip" aria-label="${tr('productViews')}">
      ${thumbs}
     </div>
    </div>

    <div class="body">
     <div class="ritual-label">
      ${lang==='ar'?'الطقس':'RITUAL'} ${p.num} · ${p.ritual[lang]}
     </div>

     <h3 class="name">${p.name[lang]}</h3>

     <div class="sub">${p.sub[lang]}</div>
     <div class="catalog-availability ${p.available?'is-available':'is-coming'}">${p.microLot?'<span class="catalog-micro-lot">MICRO LOT</span> · ':''}${tr(p.available?'available':'comingSoon')}</div>
     ${sizePicker(p)}

     <div class="product-view-tags" aria-hidden="true">
      <span class="product-view-tag">${tr('packshot')}</span>
      <span class="product-view-tag">${tr('detail')}</span>
      <span class="product-view-tag">${tr('usage')}</span>
     </div>

     <div class="meta">
      ${p.available?`<span class="price">${money(p.price)}</span>`:''}

      <div class="product-card-actions">
       <button
        class="small product-discover"
        type="button"
        onclick="openProduct('${p.num}',getCardImageIndex('${p.num}'))"
       >${tr('gallery')}</button>

       ${p.available?`<button class="small" type="button" onclick="add('${p.num}')">${tr('add')}</button>`:''}
      </div>
     </div>
    </div>
   </article>
  `;
 }).join('');

 renderCollectionEditorial();
}

function renderCollectionEditorial(){
 const shop=document.querySelector('#shop .container');
 const products=document.querySelector('#products');
 if(!shop||!products)return;

 let block=document.querySelector('#productCollectionEditorial');

 if(!block){
  block=document.createElement('article');
  block.id='productCollectionEditorial';
  block.className='product-collection-editorial';
  products.insertAdjacentElement('afterend',block);
 }

 block.innerHTML=`
  <div class="product-collection-editorial__media">
   <img
    src="assets/img/morzea-ritual-collection-01.webp"
    alt="${lang==='ar'?'مجموعة طقوس MORZÉA الكاملة':'MORZÉA complete Moroccan ritual collection'}"
    width="1122"
    height="1402"
    loading="lazy"
    decoding="async"
    onerror="imageError(this,'assets/img/hero-woman.jpg')"
   >
  </div>

  <div class="product-collection-editorial__copy">
   <div class="product-collection-editorial__eyebrow">
    ${tr('collectionShotK')}
   </div>

   <h3>${tr('collectionShotT')}</h3>

   <p>${tr('collectionShotP')}</p>
  </div>
 `;
}

function getCardImageIndex(id){
 const active=document.querySelector(
  `[data-product-card="${id}"] .product-filmstrip__thumb.is-active`
 );
 return active?Number(active.dataset.imageIndex||0):0;
}

function setProductImage(id,index){
 const p=P[id];
 const card=document.querySelector(`[data-product-card="${id}"]`);
 if(!p||!card)return;

 const main=card.querySelector(`[data-product-main="${id}"]`);
 const count=card.querySelector(`[data-product-count="${id}"]`);

 if(main){
  main.classList.remove('product-image-fallback');
  main.src=productImage(p,index);
  main.alt=productAlt(p,index);
 }

 if(count){
  count.textContent=`0${index+1} / 03`;
 }

 card.querySelectorAll('.product-filmstrip__thumb').forEach(btn=>{
  btn.classList.toggle(
   'is-active',
   Number(btn.dataset.imageIndex)===index
  );
 });
}

function add(id){
 const p=P[id],size=selectedSizes[id];
 if(!p?.available||!p.sizes?.includes(size))return;
 const key=`${id}:${size}`;
 cart[key]=Math.min(99,(cart[key]||0)+1);
 saveCart();
 showToast(tr('added'));
}

function removeItem(id){
 delete cart[id];
 saveCart();
}

function changeCartQty(id,delta){
 if(!/^01:(250g|150g)$/.test(id)||!cart[id])return;
 const next=Math.max(0,Math.min(99,cart[id]+delta));
 if(next)cart[id]=next;else delete cart[id];
 saveCart();
}
function saveCart(){
 localStorage.setItem('morzea-cart',JSON.stringify(cart));
 renderCart();
 window.dispatchEvent(new CustomEvent('morzea:cart-change'));
}
window.MORZEA_CART={
 get:()=>({...cart}),
 replace:next=>{cart=Object.fromEntries(Object.entries(next||{}).filter(([k,q])=>/^01:(250g|150g)$/.test(k)&&Number.isInteger(q)&&q>0&&q<=99));localStorage.setItem('morzea-cart',JSON.stringify(cart));renderCart();}
};

function renderCart(){
 const c=Object.values(cart).reduce((a,b)=>a+b,0);
 document.querySelectorAll('.count').forEach(e=>e.textContent=c);
 document.querySelectorAll('[data-cart]').forEach(e=>e.setAttribute('aria-label',c+' '+(lang==='ar'?'منتجات في السلة':'items in shopping bag')));

 const body=document.querySelector('#cartBody'),
       tot=document.querySelector('#subtotal');

 if(!body)return;

 if(!c){
  body.innerHTML=`<p style="color:var(--muted)">${tr('empty')}</p>`;
  tot.textContent=money(0);
  return;
 }

 let sum=0;

 body.innerHTML=Object.entries(cart).map(([id,q])=>{
  const [code,size]=id.split(':');
  const p=P[code];
  if(!p?.available||!p.sizes?.includes(size))return '';
  sum+=p.price*q;

  return `
   <div class="cart-item">
    <img
     src="${p.img}"
     alt="${p.name[lang]}"
     width="1122"
     height="1402"
     loading="lazy"
     decoding="async"
     onerror="imageError(this,'${p.fallback}')"
    >

    <div>
     <b>${p.name[lang]} · ${size}</b>
     <div style="font-size:11px;color:var(--muted)">
      ${q} × ${money(p.price)}
     </div>
     <div class="morzea-cart-qty">
      <button type="button" class="icon" onclick="changeCartQty('${id}',-1)" aria-label="${lang==='ar'?'تقليل الكمية':'Decrease quantity'}">−</button>
      <span>${q}</span>
      <button type="button" class="icon" onclick="changeCartQty('${id}',1)" aria-label="${lang==='ar'?'زيادة الكمية':'Increase quantity'}" ${q>=99?'disabled':''}>+</button>
     </div>
    </div>

    <button
     class="icon"
     onclick="removeItem('${id}')"
     aria-label="Remove"
    >×</button>
   </div>
  `;
 }).join('');

 tot.textContent=money(sum);
}

function openCart(){
 document.querySelector('#overlay').classList.add('open');
 document.querySelector('#drawer').classList.add('open');
 document.body.classList.add('lock');
}

function closeAll(){
 const productModal=document.querySelector('#productModal');

 document.querySelector('#overlay').classList.remove('open');
 document.querySelector('#drawer').classList.remove('open');
 productModal.classList.remove('open');
 productModal.classList.remove('product-modal-v4');
 productModal.removeAttribute('aria-labelledby');
 productModal.setAttribute('aria-hidden','true');

 document.body.classList.remove('lock');
 modalProductId=null;
 modalImageIndex=0;

 if(modalPreviousFocus instanceof HTMLElement){
  modalPreviousFocus.focus({preventScroll:true});
 }
 modalPreviousFocus=null;
}

function openProduct(id,index=0){
 const p=P[id],
       m=document.querySelector('#productModal');

 if(!p||!m)return;

 modalPreviousFocus=document.activeElement instanceof HTMLElement
  ? document.activeElement
  : null;

 modalProductId=id;
 modalImageIndex=Math.max(0,Math.min(index,p.images.length-1));

 const thumbs=p.images.map((src,i)=>`
  <button
   type="button"
   class="${i===modalImageIndex?'is-active':''}"
   onclick="setModalImage(${i})"
   aria-label="${tr('gallery')} ${i+1}"
  >
   <img
    src="${src}"
    alt="${productAlt(p,i)}"
    width="1122"
    height="1402"
    loading="lazy"
    decoding="async"
    onerror="imageError(this,'${p.fallback}')"
   >
  </button>
 `).join('');

 m.classList.add('product-modal-v4');

 m.innerHTML=`
  <button
   class="close"
   onclick="closeAll()"
   aria-label="${lang==='ar'?'إغلاق':'Close'}"
  >×</button>

  <div class="modal-grid">
   <div class="product-modal-gallery">
    <div class="product-modal-main">
     <img
      id="productModalMainImage"
      src="${productImage(p,modalImageIndex)}"
      alt="${productAlt(p,modalImageIndex)}"
      width="1122"
      height="1402"
      decoding="async"
      onerror="imageError(this,'${p.fallback}')"
     >

     <span
      class="product-modal-counter"
      id="productModalCounter"
     >0${modalImageIndex+1} / 03</span>
    </div>

    <div class="product-modal-filmstrip">
     ${thumbs}
    </div>
   </div>

   <div class="modal-copy">
    <div class="ritual-label">
     ${lang==='ar'?'الطقس':'RITUAL'} ${p.num} · ${p.ritual[lang]}
    </div>

    <h2
     class="title"
     id="productModalTitle"
     style="font-size:46px"
    >${p.name[lang]}</h2>

    <p>${p.desc[lang]}</p>
    <div class="catalog-availability ${p.available?'is-available':'is-coming'}">${p.microLot?'<span class="catalog-micro-lot">MICRO LOT</span> · ':''}${tr(p.available?'available':'comingSoon')}</div>
    ${sizePicker(p)}

    <div class="product-view-tags">
     <span class="product-view-tag">${tr('packshot')}</span>
     <span class="product-view-tag">${tr('detail')}</span>
     <span class="product-view-tag">${tr('usage')}</span>
    </div>

    <div class="modal-price-line">
     ${p.available?`<span class="price">${money(p.price)}</span>`:''}
     <span>${tr('productViews')}</span>
    </div>

    ${p.available?`<button class="btn primary" onclick="add('${id}');closeAll()">${tr('add')}</button>`:''}

    <div class="acc">
     <button>
      <span>${tr('how')}</span>
      <span>+</span>
     </button>
     <div class="content">${p.how[lang]}</div>

     <button>
      <span>${tr('proof')}</span>
      <span>+</span>
     </button>
     <div class="content">${p.origin[lang]}</div>

     <button>
      <span>${tr('care')}</span>
      <span>+</span>
     </button>
     <div class="content">${tr('careText')}</div>
    </div>
   </div>
  </div>
 `;

 m.setAttribute('role','dialog');
 m.setAttribute('aria-modal','true');
 m.setAttribute('aria-labelledby','productModalTitle');
 m.setAttribute('aria-hidden','false');

 document.querySelector('#overlay').classList.add('open');
 m.classList.add('open');
 document.body.classList.add('lock');

 requestAnimationFrame(()=>{
  const firstFocusable=m.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
  if(firstFocusable instanceof HTMLElement){
   firstFocusable.focus({preventScroll:true});
  }
 });
}

function setModalImage(index){
 if(!modalProductId)return;

 const p=P[modalProductId];
 modalImageIndex=Math.max(0,Math.min(index,p.images.length-1));

 const main=document.querySelector('#productModalMainImage');
 const counter=document.querySelector('#productModalCounter');

 if(main){
  main.classList.remove('product-image-fallback');
  main.src=productImage(p,modalImageIndex);
  main.alt=productAlt(p,modalImageIndex);
 }

 if(counter){
  counter.textContent=`0${modalImageIndex+1} / 03`;
 }

 document
  .querySelectorAll('#productModal .product-modal-filmstrip button')
  .forEach((btn,i)=>{
   btn.classList.toggle('is-active',i===modalImageIndex);
  });
}

function showToast(s){
 const e=document.querySelector('#toast');
 e.textContent=s;
 e.classList.add('show');
 setTimeout(()=>e.classList.remove('show'),1600);
}

document.addEventListener('DOMContentLoaded',()=>{
 applyLang();

 document.querySelectorAll('.lang').forEach(b=>{
  b.onclick=()=>{
   lang=lang==='en'?'ar':'en';
   localStorage.setItem('morzea-lang',lang);
   applyLang();
  };
 });

 document.querySelectorAll('[data-cart]').forEach(b=>{
  b.onclick=openCart;
 });

 document.querySelector('#overlay').onclick=closeAll;

 document.addEventListener('keydown',e=>{
  const modal=document.querySelector('#productModal');

  if(e.key==='Escape'){
   closeAll();
   return;
  }

  if(
   e.key!=='Tab' ||
   !modal.classList.contains('open')
  ){
   return;
  }

  const focusable=[...modal.querySelectorAll(
   'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'
  )].filter(el=>!el.hasAttribute('disabled') && el.getAttribute('aria-hidden')!=='true');

  if(!focusable.length){
   e.preventDefault();
   return;
  }

  const first=focusable[0];
  const last=focusable[focusable.length-1];

  if(e.shiftKey && document.activeElement===first){
   e.preventDefault();
   last.focus();
  }else if(!e.shiftKey && document.activeElement===last){
   e.preventDefault();
   first.focus();
  }
 });

 // Newsletter handled by customer module.
});
