(()=>{'use strict';
const items=window.CATALOG,byId=Object.fromEntries(items.map(u=>[u.id,u]));
const app=document.getElementById('app'),sheet=document.getElementById('sheet');
const qs=new URLSearchParams(location.search);
const cats={phone:'iPhone',tablet:'iPad',mac:'Mac',audio:'耳机',watch:'手表',pencil:'手写笔'};
const devices={iphone15:'iPhone 15',iphone13:'iPhone 13',ipadair5:'iPad Air 5'};
const fresh=()=>({cat:'',max:0,grade:0,battery:0,capacity:0,sort:'recommend',warehouse:false});
const guideFresh=()=>({cat:'',budget:0,task:'',depth:'',rank:'price'});
const initial=()=>({view:'home',qualityTab:'quality',dealTab:'flash',device:'',guide:guideFresh(),filters:fresh(),listFilters:fresh(),list:null,id:'',query:'',limit:4,compare:[],origin:''});
let state=initial(),stack=[];
if(qs.get('mode')==='export')document.body.classList.add('export');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=x=>Number(x).toLocaleString('en-US');
const act=(a,v='',extra='')=>`data-act="${a}" data-value="${esc(v)}" ${extra}`;
const img=u=>`<img src="assets/${u.image}" alt="${esc(u.name)}示意图">`;
const battery=u=>u.battery===null?'电池数据未提供':`电池${u.battery}%`;
const cp=x=>JSON.parse(JSON.stringify(x));
const top=()=>window.scrollTo({top:document.getElementById('phone').offsetTop,behavior:'instant'});
function go(view,patch={}){stack.push({state:cp(state),scroll:scrollY});state={...state,...patch,view};render();top();}
function back(){const old=stack.pop();if(!old){state.view='home';render();top();return;}state=old.state;render();window.scrollTo({top:old.scroll,behavior:'instant'});}
function update(){const y=scrollY;render();window.scrollTo({top:y,behavior:'instant'});}
function header(title='苹果馆',home=false){return `<header class="shop-head"><button ${act(home?'electronics':'back')} class="back" aria-label="${home?'返回电子城':'返回'}">‹</button><h2>${esc(title)}</h2>${home?`<button class="search" ${act('search')}>⌕ 搜索型号 / 商品</button><button class="mall" ${act('electronics')}><span>转</span>电子城</button>`:`<button class="plain" ${act('home')}>首页</button>`}</header>`;}
function photo(u,showCampaign=true){return `<span class="photo">${img(u)}<small>图示</small>${u.nearNew?'<em class="nearnew-label">准新机</em>':''}${showCampaign&&u.promo?`<em class="campaign-label">${u.promo==='flash'?'限时秒杀':'低价爆款'}</em>`:''}</span>`;}
function card(u,mode='mini',proof='',showCampaign=true){return `<button class="unit ${mode}" ${act('unit',u.id)}>${photo(u,showCampaign)}<span class="unit-copy"><b>${esc(u.name)}</b><span class="config">${esc(u.config)}</span><span class="condition">${u.grade}新 · 功能${u.func} · ${u.battery===null?'电池待核':`${u.battery}%电池`}</span>${proof?`<span class="proof">${esc(proof)}</span>`:''}<span class="price">¥<strong>${cash(u.price)}</strong>${u.promo?`<em>${u.promo==='flash'?'秒杀':'低价爆款'}</em>`:''}</span>${mode==='full'||mode==='deal-row'?`<span class="defect">${esc(u.body)}</span>`:''}</span></button>`;}
// Channel membership is a separate fixture, never inferred from appearance grade.
const nearNewPool=()=>items.filter(u=>u.stock&&u.nearNew);
const qualityPool=()=>items.filter(u=>u.stock&&u.quality&&u.grade===99&&u.battery>=95&&['phone','tablet','mac'].includes(u.cat));
const dealPool=(kind)=>items.filter(u=>u.stock&&u.promo&&(!kind||u.promo===kind));
const campaigns={
  flash:{name:'限时秒杀',link:'更多秒杀'},
  low:{name:'低价爆款',link:'更多爆款'}
};
const accessoryPool=()=>items.filter(u=>u.compat&&(!state.device||u.compat.includes(state.device)));
function head(t,action='',value='',link='更多'){return `<div class="floor-head"><h3>${t}</h3>${action?`<button ${act(action,value)}>${link} ›</button>`:''}</div>`;}
function banner(){return `<button class="banner" id="floor-banner" ${act('collection','banner')} aria-label="AirPods限时补贴，进入会场"><img src="assets/airpods-banner.jpg" alt="苹果焕新季 AirPods限时补贴 进入会场"></button>`;}
function resources(){return `<nav class="resources" id="floor-resources" aria-label="固定品类入口">${[['phone','p15-99','iPhone'],['tablet','air5-99','iPad'],['mac','macm2-99','Mac'],['audio','pods-pro2','AirPods'],['watch','watch9','Watch']].map(([id,u,n])=>`<button ${act('category',id)}>${img(byId[u])}<b>${n}</b></button>`).join('')}</nav>`;}
const qualityChannels={
  quality:{name:'好成色精选',more:'更多好成色',summary:'99新 · 电池95%以上'},
  nearnew:{name:'准新机',more:'进入准新机',summary:'准新机频道精选'}
};
function qualityFloor(){
  const active=state.qualityTab,channel=qualityChannels[active];
  const pool=active==='nearnew'?nearNewPool():qualityPool().filter(unit=>!unit.nearNew);
  const tabs=Object.entries(qualityChannels).map(([key,entry])=>`<button role="tab" id="quality-tab-${key}" aria-selected="${key===active}" aria-controls="quality-panel" tabindex="${key===active?0:-1}" ${act('quality-tab',key)}>${entry.name}</button>`).join('');
  return `<section class="floor quality quality-channels" id="floor-quality">
    ${head('品质选购')}
    <div class="campaign-head"><div class="campaign-tabs" role="tablist" aria-label="选择品质频道">${tabs}</div><button class="campaign-more" ${act('collection',active)}>${channel.more} ›</button></div>
    <div role="tabpanel" id="quality-panel" aria-labelledby="quality-tab-${active}"><p class="floor-sub">${channel.summary}</p><div class="three">${pool.slice(0,3).map(u=>card(u,'mini',u.body,false)).join('')}</div></div>
  </section>`;
}
function dealsFloor(){
  const active=state.dealTab;
  const campaign=campaigns[active];
  const tabs=Object.entries(campaigns).map(([key,entry])=>{
    const selected=key===active;
    return `<button role="tab" id="campaign-tab-${key}" aria-selected="${selected}" aria-controls="campaign-panel" tabindex="${selected?0:-1}" ${act('deal-tab',key)}>${entry.name}</button>`;
  }).join('');
  const cards=dealPool(active).slice(0,3).map(unit=>card(unit,'mini',`本机直降 ¥${unit.reference-unit.price}`,false)).join('');
  return `<section class="floor deals campaign-floor" id="floor-deals" aria-label="优惠购">
    ${head('优惠购')}
    <div class="campaign-head">
      <div class="campaign-tabs" role="tablist" aria-label="选择优惠频道">${tabs}</div>
      <button class="campaign-more" ${act('collection',active)} aria-label="进入${campaign.name}频道">${campaign.link} ›</button>
    </div>
    <div role="tabpanel" id="campaign-panel" aria-labelledby="campaign-tab-${active}"><div class="three">${cards}</div></div>
  </section>`;
}
function accessoryFloor(){
  const pool=accessoryPool();
  const picks=[pool.find(u=>u.id==='pods-pro2'),pool.find(u=>u.cat==='pencil')||pool.find(u=>u.cat==='watch')].filter(Boolean);
  const content=state.device?`<div class="accessory-device"><span>已选：${devices[state.device]}</span><button ${act('device')}>更换设备 ›</button></div><div class="two">${picks.map(u=>card(u,'accessory-mini',u.feature)).join('')}</div>`:`<button class="pair-entry" ${act('device')}><span class="pair-icons">${img(byId['pods-pro2'])}${img(byId['watch-se'])}</span><span><b>选设备，看看怎么搭</b><small>耳机 · 手表 · 手写笔</small></span><em>选择设备 ›</em></button>`;
  return `<section class="floor accessories compact-accessories" id="floor-accessory">${head('搭配选购更划算','collection','accessory','更多配件')}${content}</section>`;
}
const taskOptions={phone:[['daily','日常使用'],['video','拍视频'],['gaming','玩游戏']],tablet:[['notes','网课笔记'],['draw','画画'],['videolite','轻剪视频']],mac:[['office','办公学习'],['edit','剪映剪视频'],['multitask','多任务办公']],audio:[['anc','通勤降噪'],['call','日常通话']],watch:[['run','运动记录'],['aod','常亮看时间']],pencil:[['notes','手写笔记'],['draw','绘画']]};
const budgets={phone:[2000,3000,5000],tablet:[2000,3000,5000],mac:[4000,5000,7000],audio:[500,1000,1500],watch:[800,1500,2500],pencil:[500,800,1200]};
const taskName=g=>taskOptions[g.cat]?.find(([id])=>id===g.task)?.[1]||'';
const isAccessory=()=>['audio','watch','pencil'].includes(state.guide.cat);
function guideStep(){const g=state.guide;if(!g.cat)return 'cat';if(isAccessory()&&!state.device)return 'device';if(!g.budget)return 'budget';if(!g.task)return 'task';if(g.task==='edit'&&!g.depth)return 'depth';return 'ready';}
function guideSummary(){const g=state.guide;return [cats[g.cat],isAccessory()&&state.device?devices[state.device]:'',g.budget?`¥${g.budget}以内`:'',taskName(g),g.depth==='4k'?'多轨4K':g.depth==='1080'?'1080p短视频':''].filter(Boolean).join(' · ');}
function helper(){const g=state.guide,step=guideStep(),stepNum=step==='cat'?1:step==='device'?2:step==='budget'?(isAccessory()?3:2):step==='task'?(isAccessory()?4:3):4;let question='',options=[];
if(step==='device')question='你正在用哪台设备？',options=Object.entries(devices);
if(step==='cat')question='你想选什么？',options=Object.entries(cats);
if(step==='budget')question='最多准备花多少？',options=budgets[g.cat].map(v=>[v,`${v}元以内`]);
if(step==='task')question='主要用来做什么？',options=taskOptions[g.cat];
if(step==='depth')question='主要剪什么样的视频？',options=[['1080','1080p短视频'],['4k','多轨4K视频']];
if(step==='ready')question='按这些需求，看看可买的商品';
return `<section class="floor helper" id="floor-helper">${head('不知道怎么选？')}<div class="helper-box"><div class="helper-top"><span>选购帮手</span><small>${step==='ready'?'条件已选好':`第${stepNum}步`}</small></div>${g.cat?`<div class="answers"><button ${act('guide-edit','cat')}>${cats[g.cat]} ×</button>${isAccessory()&&state.device?`<button ${act('device')}>${devices[state.device]} ×</button>`:''}${g.budget?`<button ${act('guide-edit','budget')}>${g.budget}元内 ×</button>`:''}${g.task?`<button ${act('guide-edit','task')}>${taskName(g)} ×</button>`:''}</div>`:''}<h4>${question}</h4>${options.length?`<div class="choices ${step==='cat'?'six-choices':''}">${options.map(([id,n])=>`<button ${act('guide-answer',id,`data-step="${step}"`)}>${n}</button>`).join('')}</div>`:`<p class="helper-summary">${guideSummary()}</p><button class="primary" ${act('guide-result')}>查看选购建议</button>`}<div class="helper-bottom">${g.cat?`<button ${act('guide-reset')}>重新选择</button>`:'<span>选设备、预算和用途，再看推荐</span>'}<button ${act('feed-jump')}>直接逛商品 ›</button></div></div></section>`;}
function filtered(pool,f){let r=pool.filter(u=>(!f.cat||u.cat===f.cat)&&(!f.max||u.price<=f.max)&&(!f.grade||u.grade>=f.grade)&&(!f.battery||(u.battery!==null&&u.battery>=f.battery))&&(!f.capacity||u.capacity>=f.capacity)&&(!f.warehouse||u.warehouse));if(f.sort==='price')r.sort((a,b)=>a.price-b.price);if(f.sort==='price-desc')r.sort((a,b)=>b.price-a.price);return r;}
function toolsBar(f){return `<div class="tools"><div><button ${act('sort','recommend')} class="${f.sort==='recommend'?'active':''}">综合</button><button ${act('sort',f.sort==='price'?'price-desc':'price')} class="${f.sort.includes('price')?'active':''}">价格 ${f.sort==='price'?'↑':f.sort==='price-desc'?'↓':'⇅'}</button><button ${act('filters')}>${cats[f.cat]||'品类'} ⌄</button><button ${act('filters')}>筛选 ⚲</button></div><div class="quick"><button ${act('warehouse')} class="${f.warehouse?'active':''}">在仓直发</button><button ${act('filters')}>${f.grade?`${f.grade}新以上`:'成色'}⌄</button><button ${act('filters')}>${f.capacity?`${f.capacity}GB+`:'容量'}⌄</button><button ${act('filters')}>${f.max?`${f.max}元内`:'价格区间'}⌄</button></div>${f.cat||f.max||f.grade||f.capacity||f.battery||f.warehouse?`<button class="clear" ${act('clear-filters')}>清除筛选 ×</button>`:''}</div>`;}
function feed(){const pool=filtered(items,state.filters),ordered=state.filters.sort==='recommend'?pool.slice().sort((a,b)=>['p13pro-95','ipadpro-99','macm2-95','p16-99'].indexOf(b.id)-['p13pro-95','ipadpro-99','macm2-95','p16-99'].indexOf(a.id)):pool;return `<section class="floor feed" id="floor-feed">${head('全部商品')} ${toolsBar(state.filters)}<p class="count">${pool.length}件商品</p><div class="two">${ordered.slice(0,state.limit).map(u=>card(u,'full')).join('')}</div>${!pool.length?empty('没有符合条件的商品','filters'):pool.length>state.limit?`<button class="more" ${act('more')}>继续浏览</button>`:''}</section>`;}
function home(){return header('苹果馆',true)+banner()+resources()+qualityFloor()+dealsFloor()+accessoryFloor()+helper()+feed();}
function collectionPool(){const l=state.list;if(l.kind==='guide')return l.ids.map(id=>byId[id]);if(l.kind==='category')return items.filter(u=>u.cat===l.id);if(l.id==='quality')return qualityPool();if(l.id==='nearnew')return nearNewPool();if(l.id==='deals')return dealPool();if(campaigns[l.id])return dealPool(l.id);if(l.id==='banner')return items.filter(u=>u.cat==='audio'&&u.promo);if(l.id==='accessory')return accessoryPool();if(l.kind==='search')return items.filter(u=>u.name.toLowerCase().replace(/\s/g,'').includes(state.query.toLowerCase().replace(/\s/g,'')));return items;}
function collection(id){const titles={quality:'好成色精选',nearnew:'准新机 · 苹果专区',deals:'全部优惠商品',flash:'限时秒杀 · 苹果专区',low:'低价爆款 · 苹果专区',accessory:state.device?`搭配 ${devices[state.device]}`:'苹果配件',banner:'AirPods 活动商品'};go('list',{list:{kind:'collection',id,title:titles[id]},listFilters:fresh(),limit:8});}
function empty(t,action){return `<div class="empty"><b>${t}</b><p>可以调整已选条件，再看看。</p><button ${act(action)}>调整条件</button></div>`;}
function list(){const pool=filtered(collectionPool(),state.listFilters);return header(state.list.title)+`<div class="list-intro"><h3>${esc(state.list.title)}</h3><p>${state.list.id==='nearnew'?'准新机频道精选 · 本机价格与机况':state.list.id==='quality'?'99新 · 电池95%以上 · 机况字段可核对':campaigns[state.list.id]?`${campaigns[state.list.id].name}频道 · 仅看苹果商品`:state.list.id==='deals'?'活动价格对应这台机器':state.list.id==='accessory'?'具体适配请核对商品说明':'每件商品单独展示价格与机况'}</p></div>`+toolsBar(state.listFilters)+`<p class="count inset">${pool.length}件商品</p><div class="two inset">${pool.slice(0,state.limit).map(u=>card(u,'full')).join('')}</div>${!pool.length?empty('暂无符合条件的商品','filters'):pool.length>state.limit?`<button class="more" ${act('more')}>继续浏览</button>`:''}`;}
function guideCandidates(){const g=state.guide;return items.filter(u=>{if(u.cat!==g.cat||u.price>g.budget)return false;if(isAccessory()&&(!state.device||!u.compat?.includes(state.device)))return false;if(['video','videolite'].includes(g.task)&&u.capacity<256)return false;if(g.task==='gaming'&&u.gen<14)return false;if(g.task==='edit'&&(u.memory<(g.depth==='4k'?24:16)||u.capacity<512))return false;if(g.task==='multitask'&&u.memory<16)return false;if(g.task==='anc'&&u.id!=='pods-pro2')return false;if(g.task==='aod'&&u.id!=='watch9')return false;return true;}).sort((a,b)=>g.rank==='grade'?b.grade-a.grade||a.price-b.price:g.rank==='capacity'?b.capacity-a.capacity||a.price-b.price:g.rank==='new'?(b.gen||0)-(a.gen||0)||a.price-b.price:a.price-b.price);}
function rationale(u){const g=state.guide;const lines=[];if(g.cat==='mac')lines.push(`${u.memory}GB内存 / ${u.capacity}GB存储`);else if(u.capacity)lines.push(`${u.capacity}GB存储`);if(isAccessory())lines.push(u.feature);else lines.push(`${u.grade}新，${battery(u)}`);return lines.join(' · ');}
function tradeoff(u){const pool=guideCandidates(),low=pool.reduce((a,b)=>a.price<b.price?a:b,u);if(u.grade===99&&u.price>low.price)return `比最低价候选贵 ¥${cash(u.price-low.price)}，换到${u.grade}新机况`;if(u.cat==='mac'&&u.memory===8)return '8GB内存，重度多任务余量较少';if(u.capacity===64)return '64GB容量，素材多时需要管理空间';if(u.capacity===128)return '128GB容量，视频多时更容易不够用';if(u.grade<99)return u.body;if(u.id==='pods2')return '不支持主动降噪';if(u.id==='watch-se')return '不支持全天候显示';if(u.battery===null)return '电池状态需要进一步核对';return u.compat?'购买前还需核对系统与适配信息':`距预算上限还剩 ¥${cash(state.guide.budget-u.price)}`;}
function results(){const g=state.guide,pool=guideCandidates(),shown=pool.slice(0,3);return header('选购建议')+`<section class="result-head"><small>按你的需求匹配</small><h3>${taskName(g)}</h3><p>${guideSummary()}</p><button ${act('edit-guide')}>修改需求 ›</button></section><div class="result-rule"><b>本次怎么选</b><p>${g.task==='edit'?`先按 ${g.depth==='4k'?'24':'16'}GB 内存、512GB 存储圈选，再比较价格与机况。`:isAccessory()?`先匹配 ${devices[state.device]}，再按用途与预算选商品。`:g.task==='video'||g.task==='videolite'?'先按256GB及以上存储圈选，再比较价格与机况。':'先保留预算内的候选，再比较配置、成色与价格。'}</p><small>用途与适配规则为方案样例，实际软件表现、系统版本需核验。</small></div>${pool.length?`<div class="result-rank"><span>${pool.length}件符合条件</span><select id="result-rank" aria-label="推荐排序"><option value="price" ${g.rank==='price'?'selected':''}>价格更低</option><option value="grade" ${g.rank==='grade'?'selected':''}>成色更好</option>${g.cat==='phone'||g.cat==='tablet'||g.cat==='mac'?`<option value="capacity" ${g.rank==='capacity'?'selected':''}>容量更大</option><option value="new" ${g.rank==='new'?'selected':''}>型号更新</option>`:''}</select></div>${shown.map((u,i)=>`<article class="recommend-card"><div class="rec-top">${photo(u)}<div><small>候选 ${i+1}</small><h3>${u.name}</h3><p>${u.config}</p><strong>¥${cash(u.price)}</strong></div></div><p class="match">${rationale(u)}</p><p class="tradeoff">需要取舍：${tradeoff(u)}</p><div class="rec-actions">${pool.length>1?`<button ${act('compare-add',u.id)} aria-pressed="${state.compare.includes(u.id)}">${state.compare.includes(u.id)?'已加入对比':'加入对比'}</button>`:''}<button ${act('unit',u.id)}>看这台详情 ›</button></div></article>`).join('')}<div class="result-actions">${pool.length>1?`<button class="primary" ${act('compare')}>对比已选 ${state.compare.length} 件</button>`:''}<button class="secondary" ${act('guide-all')}>查看全部 ${pool.length} 件</button></div>`:`<div class="empty result-empty"><b>暂无同时符合条件的商品</b><p>当前条件：${guideSummary()}</p>${g.task==='edit'&&g.depth==='4k'?`<button ${act('relax','budget')}>把预算改为7000元</button><button ${act('relax','task')}>改为1080p短视频</button>`:`<button ${act('edit-guide')}>调整用途或预算</button>`}</div>`}`;}
function detail(){const u=byId[state.id];return header('商品详情')+`<div class="detail-photo">${img(u)}<span>图片示意 · 本机 ${u.id}</span></div><section class="detail-main"><div class="detail-price">¥${cash(u.price)}${u.promo?`<em>${u.promo==='flash'?'秒杀价':'低价爆款'} · 省${u.reference-u.price}元</em>`:''}</div><h3>${u.name} ${u.config}</h3><p>${u.grade}新 · 功能${u.func} · ${battery(u)}</p>${u.promo?`<p class="ref-price">本机活动前展示价 ¥${u.reference}（样例）</p>`:''}</section><section class="detail-section"><h3>这件商品的情况</h3>${[['屏幕',u.screen],['机身',u.body],['电池',u.battery===null?'未提供检测值':`${u.battery}%`],['发货',u.warehouse?'在仓直发':'商家发货'],...(u.compat?[['适配说明',u.compatNote]]:[]),...(u.nearNew?[['所属频道','准新机']]:[]),['维修 / 质检报告','未接入，需购买前核对']].map(([k,v])=>`<div class="fact"><span>${k}</span><b>${v}</b></div>`).join('')}</section><section class="detail-section"><small>评审样例，图片不能作为这台机器的实拍证据。</small></section><div class="detail-actions"><button class="secondary" ${act('back')}>返回比较</button><button class="primary" ${act('select',u.id)}>选这件 · ¥${cash(u.price)}</button></div>`;}
function comparePage(){const arr=state.compare.map(id=>byId[id]);const low=arr.reduce((a,b)=>a.price<b.price?a:b),high=arr.reduce((a,b)=>a.price>b.price?a:b);const differences=[];if(high.grade!==low.grade)differences.push(`外观成色 ${low.grade}新 → ${high.grade}新`);if(high.capacity!==low.capacity&&high.capacity&&low.capacity)differences.push(`存储 ${low.capacity}GB → ${high.capacity}GB`);if(high.battery!==null&&low.battery!==null&&high.battery!==low.battery)differences.push(`电池 ${low.battery}% → ${high.battery}%`);return header('候选商品对比')+`<div class="comparison"><p class="compare-delta">${high.price===low.price?'候选价格相同':`最高与最低价差 ¥${cash(high.price-low.price)}`}${differences.length?` · ${differences.join(' · ')}`:''}</p><div class="compare-grid" style="--n:${arr.length}">${arr.map(u=>`<div>${img(u)}<b>${u.name}</b><small>${u.config}</small><strong>¥${cash(u.price)}</strong></div>`).join('')}</div>${[['成色',u=>`${u.grade}新 / 功能${u.func}`],['电池',battery],['机况',u=>u.body],['取舍',tradeoff]].map(([t,fn])=>`<h4>${t}</h4><div class="compare-grid" style="--n:${arr.length}">${arr.map(u=>`<p>${fn(u)}</p>`).join('')}</div>`).join('')}<div class="compare-grid" style="--n:${arr.length}">${arr.map(u=>`<button class="secondary" ${act('unit',u.id)}>看详情</button>`).join('')}</div></div>`;}
function electronics(){return header('电子城')+`<section class="electronics"><h3>电子城</h3><p>保留跨品牌选购入口</p><button ${act('home')}>苹果馆 <span>进入 ›</span></button><button ${act('category','phone')}>手机专区 <span>查看示例 ›</span></button><small>此处仅演示电子城与苹果馆相互返回。</small></section>`;}
function search(){return header('搜索商品')+`<form id="search-form" class="search-form"><input name="q" value="${esc(state.query)}" placeholder="如 iPhone 15 / MacBook" aria-label="搜索型号"><button class="primary">搜索</button></form><div class="search-suggestions">${['iPhone 15','MacBook Air','AirPods'].map(n=>`<button ${act('search-query',n)}>${n}</button>`).join('')}</div>`;}
function renderReview(){window.renderReviewNotes({act});}
function render(){const pages={home,list,results,detail,compare:comparePage,electronics,search};app.innerHTML=(pages[state.view]||home)()+`<p class="sample-footer">评审样例 · 价格 / 机况 / 活动为演示数据</p>`;document.getElementById('page-label').textContent=state.view==='home'?'苹果馆 · 完整频道页':state.view==='results'?'帮选结果':state.view==='list'?state.list.title:state.view==='detail'?'本机详情':'交互预览';renderReview();}
function filterForm(){const f=state.view==='home'?state.filters:state.listFilters;const base=state.view==='home'?items:collectionPool();const options=(list,v)=>list.map(([id,n])=>`<option value="${id}" ${String(id)===String(v)?'selected':''}>${n}</option>`).join('');sheet.innerHTML=`<form id="filter-form" class="sheet-body"><header><h3>筛选商品</h3><button type="button" ${act('close')} aria-label="关闭">×</button></header><p>${state.view==='home'?'仅影响底部全部商品':`仅在${esc(state.list.title)}内筛选`}</p><label>品类<select name="cat">${options([['','全部'],...Object.entries(cats).filter(([id])=>base.some(u=>u.cat===id))],f.cat)}</select></label><label>最高价<input name="max" type="number" min="0" max="999999" value="${f.max||''}" placeholder="不限"></label><div class="form-grid"><label>成色<select name="grade">${options([[0,'不限'],[95,'95新以上'],[99,'99新']],f.grade)}</select></label><label>电池<select name="battery">${options([[0,'不限'],[90,'90%以上'],[95,'95%以上']],f.battery)}</select></label><label>容量<select name="capacity">${options([[0,'不限'],[128,'128GB以上'],[256,'256GB以上'],[512,'512GB以上']],f.capacity)}</select></label><label class="check"><input type="checkbox" name="warehouse" ${f.warehouse?'checked':''}>在仓直发</label></div><button class="primary">查看结果</button></form>`;sheet.showModal();}
function deviceForm(){sheet.innerHTML=`<div class="sheet-body"><header><h3>选择已有设备</h3><button ${act('close')} aria-label="关闭">×</button></header><p>用于匹配配件；具体系统版本仍需核对。</p><div class="device-options">${Object.entries(devices).map(([id,n])=>`<button ${act('device-set',id)}>${n}<span>${state.device===id?'✓':'›'}</span></button>`).join('')}<button ${act('device-set','')}>暂不确认设备 <span>›</span></button></div></div>`;sheet.showModal();}
function guideAnswer(step,v){if(step==='device'){state.device=v;}if(step==='cat')state.guide={...guideFresh(),cat:v};if(step==='budget')state.guide={...state.guide,budget:Number(v),task:'',depth:''};if(step==='task')state.guide={...state.guide,task:v,depth:''};if(step==='depth')state.guide.depth=v;update();}
function handle(e){const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.value;
if(a==='reset'){state=initial();stack=[];render();top();return;}if(a==='back')return back();if(a==='home'){state.view='home';state.limit=4;stack=[];render();top();return;}if(a==='close'){sheet.close();return;}
if(a==='quality-tab'&&qualityChannels[v])return switchQualityTab(v);
if(a==='deal-tab'&&campaigns[v])return switchDealTab(v);
if(a==='electronics')return go('electronics');if(a==='collection')return collection(v);if(a==='category')return go('list',{list:{kind:'category',id:v,title:`${cats[v]} 专区`},listFilters:fresh(),limit:8});
if(a==='unit')return go('detail',{id:v,origin:state.view});if(a==='select'){sheet.innerHTML=`<div class="sheet-body"><header><h3>已选中这件</h3><button ${act('close')} aria-label="关闭">×</button></header><p>${byId[v].name} · ${byId[v].config}<br>本机 ${v} · ¥${cash(byId[v].price)}</p><p>原型演示，没有生成订单。</p><button class="primary" ${act('close')}>继续查看</button></div>`;sheet.showModal();return;}
if(a==='device')return deviceForm();if(a==='device-set'){state.device=v;if(isAccessory()){state.guide.budget=0;state.guide.task='';state.guide.depth='';}sheet.close();update();return;}
if(a==='guide-answer')return guideAnswer(b.dataset.step,v);if(a==='guide-reset'){state.guide=guideFresh();update();return;}if(a==='guide-edit'){if(v==='cat')state.guide=guideFresh();else if(v==='budget')state.guide={...state.guide,budget:0,task:'',depth:''};else state.guide={...state.guide,task:'',depth:''};update();return;}
if(a==='guide-result'){if(guideStep()==='ready')go('results',{compare:[]});return;}if(a==='edit-guide'){back();requestAnimationFrame(()=>document.getElementById('floor-helper')?.scrollIntoView({block:'start'}));return;}
if(a==='relax'){if(v==='budget')state.guide.budget=7000;else state.guide.depth='1080';state.compare=[];render();top();return;}
if(a==='feed-jump'){document.getElementById('floor-feed')?.scrollIntoView({behavior:'smooth'});return;}
if(a==='compare-add'){if(state.compare.includes(v))state.compare=state.compare.filter(id=>id!==v);else if(state.compare.length<3)state.compare.push(v);update();return;}
if(a==='compare'){if(state.compare.length<2){sheet.innerHTML=`<div class="sheet-body"><header><h3>先选两件商品</h3><button ${act('close')} aria-label="关闭">×</button></header><p>点击候选商品下方“加入对比”。</p><button class="primary" ${act('close')}>继续选择</button></div>`;sheet.showModal();return;}go('compare');return;}
if(a==='guide-all'){go('list',{list:{kind:'guide',title:'符合需求的商品',ids:guideCandidates().map(u=>u.id)},listFilters:fresh(),limit:8});return;}
if(a==='filters')return filterForm();const f=state.view==='home'?state.filters:state.listFilters;
if(a==='warehouse'){f.warehouse=!f.warehouse;update();return;}if(a==='sort'){f.sort=v;update();return;}if(a==='clear-filters'){if(state.view==='home')state.filters=fresh();else state.listFilters=fresh();update();return;}if(a==='more'){state.limit+=6;update();return;}
if(a==='search')return go('search',{query:''});if(a==='search-query'){state.query=v;go('list',{list:{kind:'search',title:`搜索：${v}`},listFilters:fresh(),limit:8});return;}
if(a==='demo'){state.view='home';stack=[];state.guide=v==='accessory'?{cat:'pencil',budget:500,task:'notes',depth:'',rank:'price'}:{cat:'mac',budget:5000,task:'edit',depth:'1080',rank:'price'};if(v==='accessory')state.device='ipadair5';render();go('results',{compare:[]});}
}
function switchQualityTab(tab){
  state.qualityTab=tab;
  update();
  document.getElementById(`quality-tab-${tab}`)?.focus({preventScroll:true});
}
function switchDealTab(tab){
  state.dealTab=tab;
  update();
  document.getElementById(`campaign-tab-${tab}`)?.focus({preventScroll:true});
}
document.addEventListener('click',handle);
document.addEventListener('keydown',e=>{
  if(!e.target.matches('[role=tab]'))return;
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const quality=e.target.dataset.act==='quality-tab';
  if(!quality&&e.target.dataset.act!=='deal-tab')return;
  e.preventDefault();
  const keys=quality?['quality','nearnew']:['flash','low'];
  const current=quality?state.qualityTab:state.dealTab;
  const next=e.key==='Home'?keys[0]:e.key==='End'?keys[1]:keys.find(key=>key!==current);
  (quality?switchQualityTab:switchDealTab)(next);
});sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close();});
document.addEventListener('submit',e=>{if(e.target.id==='filter-form'){e.preventDefault();const fd=new FormData(e.target),f=fresh();for(const k of ['max','grade','battery','capacity'])f[k]=Number(fd.get(k))||0;f.cat=String(fd.get('cat'));f.warehouse=fd.has('warehouse');if(state.view==='home')state.filters=f;else state.listFilters=f;state.limit=8;sheet.close();update();}if(e.target.id==='search-form'){e.preventDefault();state.query=String(new FormData(e.target).get('q')||'');go('list',{list:{kind:'search',title:`搜索：${state.query}`},listFilters:fresh(),limit:8});}});
app.addEventListener('change',e=>{if(e.target.id==='result-rank'){state.guide.rank=e.target.value;update();}});
render();
})();
