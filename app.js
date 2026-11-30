(() => {
  'use strict';
  const {models,units,campaigns,themes,hotModels}=window.REVIEW_DATA;
  const modelMap=Object.fromEntries(models.map(m=>[m.id,m]));
  const unitMap=Object.fromEntries(units.map(u=>[u.id,u]));
  const themeMap=Object.fromEntries(themes.map(t=>[t.id,t]));
  const app=document.getElementById('app'),dialog=document.getElementById('filter-dialog');
  const params=new URLSearchParams(location.search);
  const names={iphone:'iPhone',ipad:'iPad',mac:'Mac'};
  const freshFilters=()=>({min:0,max:0,model:'',capacity:0,grade:0,battery:0,warehouse:false,accessories:'',delivery:0});
  const initial=()=>({view:'home',hotModel:hotModels[0],homeTheme:'budget',feedFilters:freshFilters(),feedSort:'recommend',feedLimit:4,list:null,unit:null,origin:'',query:''});
  let state=initial(),historyStack=[],draft=null;
  if(params.get('mode')==='export')document.body.classList.add('export');
  const money=n=>Number(n).toLocaleString('en-US');
  const gradeText=g=>g===90?'9':String(g);
  const screenText=s=>s==='屏幕完好'?'屏幕完好':s==='屏幕有细划痕'?'屏幕细划痕':'屏幕有痕';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const act=(a,v='',extra='')=>`data-act="${a}" data-value="${esc(v)}" ${extra}`;
  const live=()=>units.filter(u=>u.stock);
  const fromIds=ids=>ids.map(id=>unitMap[id]).filter(u=>u?.stock);
  const ordered=arr=>arr.slice().sort((a,b)=>a.price-b.price);
  const photo=(u,cls='')=>`<img class="${cls}" src="assets/${esc(u.image)}" alt="${esc(u.name||modelMap[u.model]?.name||'设备')}示意图">`;
  const themeItems=id=>fromIds(themeMap[id]?.ids||[]);
  const campaignItems=id=>fromIds(campaigns[id]?.ids||[]);
  const hottest=id=>ordered(live().filter(u=>u.model===id));
  const firstFeed=['ip17-03','macm2-02','ipadpro-05','ip15-03','ip16-01','macm1-05','ipadair-05','ip14-05'];
  const excludedFeed=new Set(['ip13pro-01','ip13pro-02','ip13-02','ipadair-01','ip14-01','ip14pro-01']);
  const feedPool=()=>{const pool=live();return pool.sort((a,b)=>{const rank=u=>{const i=firstFeed.indexOf(u.id);return i>=0?i:excludedFeed.has(u.id)?1000:999;};return rank(a)-rank(b);});};
  const filter=(pool,f)=>pool.filter(u=>(!f.min||u.price>=f.min)&&(!f.max||u.price<=f.max)&&(!f.model||u.model===f.model)&&(!f.capacity||u.capacity===f.capacity)&&(!f.grade||u.grade>=f.grade)&&(!f.battery||(u.battery!==null&&u.battery>=f.battery))&&(!f.warehouse||u.warehouse===true)&&(!f.accessories||u.accessories===f.accessories)&&(!f.delivery||(u.deliveryDays!==null&&u.deliveryDays<=f.delivery)));
  const sorted=(pool,sort)=>pool.slice().sort((a,b)=>sort==='price'?a.price-b.price:sort==='price-desc'?b.price-a.price:sort==='battery'?(b.battery??-1)-(a.battery??-1)||a.price-b.price:0);
  const homeFilters=()=>state.view==='home';
  const currentFilters=()=>homeFilters()?state.feedFilters:state.list.filters;
  const currentSort=()=>homeFilters()?state.feedSort:state.list.sort;
  const currentLimit=()=>homeFilters()?state.feedLimit:state.list.limit;
  function poolForList(){
    const l=state.list;
    if(!l)return [];
    if(l.kind==='resource')return live().filter(u=>modelMap[u.model].category===l.id);
    if(l.kind==='model')return live().filter(u=>u.model===l.id);
    if(l.kind==='hot')return live().filter(u=>hotModels.includes(u.model));
    if(l.kind==='campaign')return campaignItems(l.id);
    if(l.kind==='guide'){
      if(l.lane==='low')return campaignItems('low');
      const themeId=l.lane==='recommend'?l.id:l.lane;
      const featured=previewForTheme(themeId);
      return [...featured,...themeItems(themeId).filter(u=>!featured.some(p=>p.id===u.id))];
    }
    return live();
  }
  const activePool=()=>homeFilters()?feedPool():poolForList();
  const activeItems=()=>sorted(filter(activePool(),currentFilters()),currentSort());
  const clone=o=>JSON.parse(JSON.stringify(o));
  function go(view,patch={}){historyStack.push({state:clone(state),scroll:scrollY});state={...state,...patch,view};render();window.scrollTo({top:document.getElementById('phone').offsetTop,behavior:'instant'});}
  function back(){const old=historyStack.pop();if(!old){reset();return;}state=old.state;render();window.scrollTo({top:old.scroll,behavior:'instant'});}
  function reset(){state=initial();historyStack=[];render();window.scrollTo({top:0,behavior:'instant'});}
  function rerender(){const y=scrollY;render();window.scrollTo({top:y,behavior:'instant'});}
  function openList(kind,id,title){go(kind==='guide'?'guide':'list',{list:{kind,id,title,filters:freshFilters(),sort:'recommend',limit:8,lane:'recommend'}});}
  const header=(title,home=false)=>`<header class="shop-header">${home?'<span class="zz-mark">转</span><h2>苹果馆</h2>':`<button class="back" ${act('back')} aria-label="返回">‹</button><h2 class="page-title">${esc(title)}</h2>`}<button class="search-entry ${home?'':'narrow'}" ${act('search')} aria-label="搜索机型"><span class="search-icon"></span><span>${home?'搜索型号 / 商品':'搜索'}</span></button></header>`;
  const sectionHead=(title,button='')=>`<div class="section-head"><h3>${title}</h3>${button}</div>`;
  function compact(u,origin){return `<button class="compact-unit" ${act('unit',u.id,`data-origin="${esc(origin)}"`)}><span class="compact-photo">${photo(u)}<span>图示</span></span><b>${esc(modelMap[u.model].name)}</b><small>${u.capacity}GB · ${gradeText(u.grade)}新 · 功能${u.functionGrade}</small><small class="battery-copy">电池${u.battery}% · ${screenText(u.screen)}</small><strong><i>¥</i>${money(u.price)}</strong></button>`;}
  function fullCard(u){return `<button class="unit-card" ${act('unit',u.id,`data-origin="${state.view==='home'?'全部商品':esc(state.list?.title||'商品列表')}"`)}><span class="unit-photo">${photo(u)}<span class="photo-tag">图示</span></span><span class="unit-copy"><span class="unit-name"><em class="grade-badge">${u.grade===90?'9':u.grade}<small>新</small></em><em class="function-badge">${u.functionGrade}</em> ${esc(modelMap[u.model].name)} ${u.capacity}GB ${esc(u.color)}</span><span class="unit-facts"><span>外观 ${u.grade===90?'9':u.grade}</span> ${esc(u.screen)}<br><span>功能 ${u.functionGrade}</span> 电池健康${u.battery}%</span><span class="unit-price"><small>¥</small>${money(u.price)}</span><span class="unit-blemish">${u.warehouse?'#在仓直发　':''}${esc(u.body)}</span></span></button>`;}
  function banner(){return `<button class="banner" id="floor-banner" ${act('campaign','banner')}><span class="offer-copy"><small>苹果馆 · 本周精选</small><strong>iPhone 17</strong><span class="offer-price"><b>¥${money(hottest('ip17')[0].price)}</b>起 · 256GB / 95新</span><span class="offer-cta">进入专场 ›</span></span>${photo(modelMap.ip17)}</button>`;}
  function resources(){return `<nav class="resource-row" id="floor-resources" aria-label="固定资源位">${[['iphone','iPhone','ip13pro'],['ipad','iPad','ipadpro'],['mac','Mac','macm2']].map(([id,n,m])=>`<button ${act('resource',id)}>${photo(modelMap[m])}<b>${n}</b><small>专区 ›</small></button>`).join('')}</nav>`;}
  function hotFloor(){const m=modelMap[state.hotModel],pool=hottest(m.id),caps=[...new Set(pool.map(u=>u.capacity))].sort((a,b)=>a-b),grades=[...new Set(pool.map(u=>u.grade))].sort((a,b)=>a-b);return `<section class="section hot-floor" id="floor-hot">${sectionHead('热销机型',`<button ${act('all-hot')}>全部热销 ›</button>`)}<div class="hot-tabs" role="group" aria-label="热销机型">${hotModels.map(id=>`<button ${act('hot-switch',id)} aria-pressed="${state.hotModel===id}">${esc(modelMap[id].name.replace('iPhone ',''))}</button>`).join('')}</div><div class="hot-bundle"><button class="hot-overview" ${act('model',m.id)}><span><b>${esc(m.name)}</b><small>${caps.join(' / ')}GB · ${grades.map(gradeText).join(" / ")}新</small></span><span class="bundle-link">${pool.length} 台同款 ›</span></button><div class="bundle-caption"><span>同款低价好货</span><small>${m.scope}</small></div><div class="compact-grid">${pool.slice(0,2).map(u=>compact(u,'热销机型 / 同款低价')).join('')}</div></div></section>`;}
  function marketing(){return `<section class="section marketing-floor" id="floor-marketing">${sectionHead('超值好货')}<div class="marketing-grid">${['low','flash'].map(id=>{const c=campaigns[id],u=campaignItems(id)[0];return `<article class="marketing-card ${id}"><button class="marketing-entry" ${act('campaign',id)}><strong>${c.title}</strong><span>${id==='low'?'进入低价专区':'进入秒杀专场'} ›</span></button>${compact(u,c.title)}</article>`;}).join('')}</div></section>`;}
  function previewForTheme(id){const order={budget:['ip14-01','ip14pro-01'],photo:['ip15pro-01','ip14pro-02'],battery:['ip17-02','ip16-02']};const pool=themeItems(id),preferred=(order[id]||[]).map(i=>unitMap[i]).filter(u=>u?.stock&&pool.some(p=>p.id===u.id));return [...preferred,...pool.filter(u=>!preferred.some(p=>p.id===u.id))].slice(0,2);}
  function guideFloor(){const theme=themeMap[state.homeTheme];return `<section class="section guide-floor" id="floor-guide">${sectionHead('帮你甄选',`<button ${act('guide',theme.id)}>进入帮选 ›</button>`)}<div class="guide-preview"><div class="theme-tabs" role="group" aria-label="帮选主题预览">${['budget','photo','battery'].map(id=>`<button ${act('theme-preview',id)} aria-pressed="${state.homeTheme===id}">${themeMap[id].short}</button>`).join('')}</div><div class="theme-label"><b>${esc(theme.title)}</b><span>${themeItems(theme.id).length} 台可选</span></div><div class="compact-grid">${previewForTheme(theme.id).map(u=>compact(u,theme.title)).join('')}</div><button class="guide-enter" ${act('guide',theme.id)}>进入「${esc(theme.title)}」帮选 <span>›</span></button></div></section>`;}
  function toolbars(){const f=currentFilters(),sort=currentSort();return `<div class="catalog-tools"><div class="main-tools"><button ${act('sort','recommend')} aria-pressed="${sort==='recommend'}">综合 <small>▾</small></button><button ${act('price-sort')} aria-pressed="${sort.startsWith('price')}">价格 ${sort==='price'?'↑':sort==='price-desc'?'↓':'⇅'}</button><button ${act('filters','model')} class="${f.model?'has-value':''}">${f.model?modelMap[f.model].name.replace('iPhone ',''):'型号'} ≡</button><button ${act('filters')}>筛选 <span>⚲</span></button></div><div class="secondary-tools"><button ${act('warehouse')} aria-pressed="${f.warehouse}">在仓直发</button><button ${act('filters','grade')} class="${f.grade?'has-value':''}">${f.grade?`${f.grade}新以上`:'成色'}⌄</button><button ${act('filters','capacity')} class="${f.capacity?'has-value':''}">${f.capacity?`${f.capacity}GB`:'容量'}⌄</button><button ${act('filters','accessories')} class="${f.accessories?'has-value':''}">${f.accessories==='charger'?'含充电器':f.accessories==='cable'?'含数据线':'充电配件'}⌄</button><button ${act('filters','delivery')} class="${f.delivery?'has-value':''}">${f.delivery?`${f.delivery}天内`:'送达时间'}⌄</button></div></div>`;}
  function filterSummary(){const f=currentFilters();const values=[['min',f.min?`¥${f.min}起`:''],['max',f.max?`≤¥${f.max}`:''],['battery',f.battery?`电池≥${f.battery}%`:''],['model',f.model?modelMap[f.model].name:'']].filter(x=>x[1]);return values.length?`<div class="selected-scope">${values.map(([k,v])=>`<button ${act('remove-filter',k)}>${esc(v)} ×</button>`).join('')}</div>`:'';}
  function listing(){const pool=activeItems(),shown=pool.slice(0,currentLimit());return `${filterSummary()}<div class="result-total">${pool.length} 台商品</div>${pool.length?`<div class="unit-grid">${shown.map(fullCard).join('')}</div>${pool.length>shown.length?`<button class="load-more" ${act('more')}>继续浏览</button>`:'<p class="end-note">已展示全部商品</p>'}`:`<div class="empty"><h3>暂无符合条件的商品</h3><p>试试其他型号或筛选条件</p><button ${act('filters')}>调整筛选</button><button ${act('clear-filters')}>清除附加条件</button></div>`}`;}
  function feed(){return `<section class="section feed-floor" id="floor-feed">${sectionHead('全部商品')}${toolbars()}${listing()}</section>`;}
  function home(){return header('苹果馆',true)+banner()+resources()+hotFloor()+marketing()+guideFloor()+feed()+'<p class="end-note">苹果馆</p>';}
  function listPage(){const l=state.list,pool=poolForList();let intro='';if(l.kind==='campaign')intro=`<div class="collection-hero ${l.id}"><small>苹果馆</small><h3>${esc(l.title)}</h3><p>${pool.length} 台活动商品</p></div>`;else if(l.kind==='model'){const m=modelMap[l.id];intro=`<div class="model-hero">${photo(m)}<div><h3>${esc(m.name)}</h3><p>${esc(m.scope)} · ${pool.length} 台在售</p></div></div>`;}else intro=`<div class="collection-title"><h3>${esc(l.title)}</h3><p>${pool.length} 台在售商品</p></div>`;return header(l.title)+intro+toolbars()+listing();}
  const lanes=[['recommend','推荐'],['low','低价爆款'],['photo','苹果拍照手机'],['screen','屏幕完美'],['battery','电池健康90%+'],['repair','无私修'],['game','主流游戏手机 / 平板']];
  function guidePage(){const l=state.list;return `<header class="guide-banner"><button class="back" ${act('back')} aria-label="返回">‹</button><h2>${esc(l.title)}</h2><button ${act('search')} class="guide-search">⌕ 去商城搜索</button></header><div class="guide-catalog"><nav class="guide-sidebar" aria-label="帮选主题导航">${lanes.map(([id,n])=>`<button ${act('guide-lane',id)} aria-pressed="${l.lane===id}">${n}</button>`).join('')}</nav><section class="guide-results">${toolbars()}${listing()}</section></div>`;}
  function detail(){const u=unitMap[state.unit],m=modelMap[u.model];return header('商品详情')+`<div class="detail-photo">${photo(u)}<span class="photo-tag">图示 · ${esc(u.id)}</span></div><section class="detail-info"><div class="detail-price">¥${money(u.price)}<small>本机价格</small></div><h3>${esc(m.name)} ${u.capacity}GB · ${gradeText(u.grade)}新</h3><p>${esc(u.scope)} · ${esc(u.color)} · 功能${u.functionGrade}</p><span class="origin-label">来自：${esc(state.origin)}</span></section><section class="detail-facts"><h3>本机信息</h3>${[['屏幕',u.screen],['机身',u.body],['电池健康',`${u.battery}%`],['私修情况',u.privateRepair===null?'未提供':u.privateRepair?'有私修记录':'无私修记录'],['发货',u.warehouse?'在仓直发':'商家发货'],['充电配件',u.accessories==='charger'?'含充电器':'含数据线'],['预计送达',`${u.deliveryDays} 天内（演示）`],['质检报告 / 售后','未接入']].map(([a,b])=>`<div class="fact-row"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}<div class="missing">商品信息为评审样例；图片不作为这台机器的实拍或质检证据。</div></section><div class="detail-actions"><button class="secondary" ${act('back')}>返回比较</button><button class="primary" ${act('choose',u.id)}>选这台 · ¥${money(u.price)}</button></div>`;}
  function confirm(){const u=unitMap[state.unit];return header('已选本机')+`<div class="completion"><h3>已选中这台</h3><p>${esc(modelMap[u.model].name)} ${u.capacity}GB · ${gradeText(u.grade)}新<br>本机 ${esc(u.id)} · ¥${money(u.price)}<br>原型体验结束，没有生成订单或支付。</p>${photo(u)}<button class="primary" ${act('back')}>返回本机详情</button></div>`;}
  function search(){const q=state.query.trim().toLowerCase().replace(/\s/g,'');const found=models.filter(m=>!q||m.name.toLowerCase().replace(/\s/g,'').includes(q));return `<header class="shop-header"><button class="back" ${act('back')} aria-label="返回">‹</button><form id="search-form" class="search-form"><input name="q" aria-label="搜索型号" placeholder="如 iPhone 13 Pro" value="${esc(state.query)}"><button>搜索</button></form></header><section class="search-list"><h3>${q?'搜索结果':'常见型号'}</h3>${found.map(m=>`<button ${act('model',m.id)}>${esc(m.name)}<span>查看商品 ›</span></button>`).join('')||'<p>没有匹配的机型</p>'}</section>`;}
  function render(){const pages={home,list:listPage,guide:guidePage,detail,confirm,search};app.innerHTML=(pages[state.view]||home)();document.getElementById('preview-title').textContent=state.view==='home'?'完整频道页':state.view==='guide'?`帮选落地页 · ${state.list.title}`:state.view==='list'?state.list.title:state.view==='detail'?'本机详情':'交互预览';if(document.body.classList.contains('export'))app.insertAdjacentHTML('beforeend','<div class="sample-flag">评审样例 · 排序 / 活动 / 库存 / 机况非线上数据，图片为示意</div>');}
  function sheet(){
    const base=activePool(),modelIds=[...new Set(base.map(u=>u.model))],caps=[...new Set(base.map(u=>u.capacity))].sort((a,b)=>a-b);
    const options=(values,v)=>values.map(([id,n])=>`<option value="${esc(id)}" ${String(v)===String(id)?'selected':''}>${esc(n)}</option>`).join('');
    dialog.innerHTML=`<form class="sheet" id="filters-form"><div class="sheet-head"><h3>筛选商品</h3><button type="button" ${act('close-sheet')} aria-label="关闭筛选">×</button></div><p class="sheet-note">${state.view==='home'?'仅筛选底部全部商品':`在「${esc(state.list.title)}」内筛选`}</p><div class="form-grid"><label>最低价<input type="number" name="min" min="0" max="999999" value="${draft.min||''}" placeholder="不限"></label><label>最高价<input type="number" name="max" min="0" max="999999" value="${draft.max||''}" placeholder="不限"></label></div><label>型号<select name="model">${options([['','全部型号'],...modelIds.map(id=>[id,modelMap[id].name])],draft.model)}</select></label><div class="form-grid"><label>容量<select name="capacity">${options([[0,'不限'],...caps.map(c=>[c,`${c}GB`])],draft.capacity)}</select></label><label>成色<select name="grade">${options([[0,'不限'],[90,'9新以上'],[95,'95新以上'],[99,'99新以上']],draft.grade)}</select></label><label>电池健康<select name="battery">${options([[0,'不限'],[90,'90%及以上'],[95,'95%及以上'],[100,'100%']],draft.battery)}</select></label><label>充电配件<select name="accessories">${options([['','不限'],['charger','含充电器'],['cable','含数据线']],draft.accessories)}</select></label><label>送达时间<select name="delivery">${options([[0,'不限'],[2,'预计2天内'],[3,'预计3天内']],draft.delivery)}</select></label><label class="checkbox-field"><input type="checkbox" name="warehouse" ${draft.warehouse?'checked':''}>仅在仓直发</label></div><p class="filter-error" role="alert"></p><div class="sheet-footer"><button type="button" class="secondary" ${act('reset-draft')}>重置</button><button type="submit" class="primary">查看结果</button></div></form>`;
  }
  function openFilters(field=''){draft=clone(currentFilters());sheet();dialog.showModal();if(['model','grade','capacity','accessories','delivery'].includes(field))dialog.querySelector(`[name="${field}"]`).focus();}
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.value;
    if(a==='back')return back();
    if(a==='hot-switch'){state.hotModel=v;rerender();return;}
    if(a==='theme-preview'){state.homeTheme=v;rerender();return;}
    if(a==='resource')return openList('resource',v,`${names[v]} 专区`);
    if(a==='campaign')return openList('campaign',v,campaigns[v].title);
    if(a==='model')return openList('model',v,modelMap[v].name);
    if(a==='all-hot')return openList('hot','', '热销机型 · 全部商品');
    if(a==='guide')return openList('guide',v,themeMap[v].title);
    if(a==='guide-lane'){state.list.lane=v;state.list.title=v==='recommend'?themeMap[state.list.id].title:v==='low'?campaigns.low.title:themeMap[v].title;state.list.filters=freshFilters();state.list.sort='recommend';state.list.limit=8;rerender();window.scrollTo({top:document.getElementById('phone').offsetTop,behavior:'instant'});return;}
    if(a==='unit'){if(!unitMap[v]?.stock)return;go('detail',{unit:v,origin:b.dataset.origin||''});return;}
    if(a==='choose'){if(state.unit===v&&unitMap[v]?.stock)go('confirm');return;}
    if(a==='filters')return openFilters(v);
    if(a==='warehouse'){currentFilters().warehouse=!currentFilters().warehouse;rerender();return;}
    if(a==='remove-filter'){const f=currentFilters();if(Object.keys(f).includes(v))f[v]=typeof f[v]==='string'?'':0;rerender();return;}
    if(a==='clear-filters'){if(homeFilters())state.feedFilters=freshFilters();else state.list.filters=freshFilters();rerender();return;}
    if(a==='sort'||a==='price-sort'){const val=a==='price-sort'?(currentSort()==='price'?'price-desc':'price'):v;if(homeFilters())state.feedSort=val;else state.list.sort=val;rerender();return;}
    if(a==='more'){if(homeFilters())state.feedLimit+=6;else state.list.limit+=6;rerender();return;}
    if(a==='search'){go('search',{query:''});return;}
  });
  app.addEventListener('submit',e=>{if(e.target.id==='search-form'){e.preventDefault();state.query=String(new FormData(e.target).get('q')||'');rerender();}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){dialog.close();return;}const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='close-sheet')dialog.close();if(b.dataset.act==='reset-draft'){draft=freshFilters();sheet();}});
  dialog.addEventListener('submit',e=>{if(e.target.id!=='filters-form')return;e.preventDefault();const fd=new FormData(e.target),f=freshFilters();for(const k of ['min','max','capacity','grade','battery','delivery'])f[k]=Number(fd.get(k))||0;f.model=String(fd.get('model')||'');f.accessories=String(fd.get('accessories')||'');f.warehouse=fd.has('warehouse');if(f.max&&f.min>f.max){dialog.querySelector('.filter-error').textContent='最高价不能低于最低价';return;}if(homeFilters()){state.feedFilters=f;state.feedLimit=4;}else{state.list.filters=f;state.list.limit=8;}dialog.close();rerender();});
  document.querySelector('[data-review="reset"]').addEventListener('click',reset);
  document.querySelectorAll('[data-review-floor]').forEach(b=>b.addEventListener('click',()=>{if(state.view!=='home'){state.view='home';historyStack=[];render();}document.getElementById('floor-'+b.dataset.reviewFloor)?.scrollIntoView({behavior:'smooth',block:'start'});}));
  if(params.get('view')==='guide'){state.view='guide';state.list={kind:'guide',id:themeMap[params.get('theme')]?params.get('theme'):'budget',title:themeMap[params.get('theme')]?.title||themeMap.budget.title,filters:freshFilters(),sort:'recommend',limit:8,lane:'recommend'};}
  render();
})();
