/* Synthetic catalog for the private review. No live price/stock/quality claims. */
window.REVIEW_DATA = (() => {
  const models = [
    {id:'ip13pro',name:'iPhone 13 Pro',category:'iphone',scope:'国行',base:1828,cap:128,photo:'iphone13pro-blue.jpg'},
    {id:'ip14pro',name:'iPhone 14 Pro',category:'iphone',scope:'国行',base:2818,cap:128,photo:'iphone14pro.jpg'},
    {id:'ip13',name:'iPhone 13',category:'iphone',scope:'国行',base:1899,cap:128},
    {id:'ip14',name:'iPhone 14',category:'iphone',scope:'国行',base:2399,cap:128},
    {id:'ip15',name:'iPhone 15',category:'iphone',scope:'国行',base:2999,cap:128},
    {id:'ip15pro',name:'iPhone 15 Pro',category:'iphone',scope:'国行',base:3799,cap:128},
    {id:'ip16',name:'iPhone 16',category:'iphone',scope:'国行',base:4299,cap:128},
    {id:'ip17',name:'iPhone 17',category:'iphone',scope:'国行',base:5480,cap:256},
    {id:'ipadair',name:'iPad Air 5',category:'ipad',scope:'Wi-Fi 版',base:2299,cap:64},
    {id:'ipadpro',name:'iPad Pro 2024',category:'ipad',scope:'Wi-Fi 版',base:3978,cap:256},
    {id:'macm1',name:'MacBook Air M1',category:'mac',scope:'国行 · 16GB 内存',base:3299,cap:256},
    {id:'macm2',name:'MacBook Air M2',category:'mac',scope:'国行 · 16GB 内存',base:4290,cap:256}
  ].map(m=>({...m,image:m.photo||`devices/${m.id}.svg`}));
  const variants = [
    {id:'01',add:0,grade:95,battery:88,body:'边框有 1 处使用痕迹',color:'深色'},
    {id:'02',add:160,grade:95,battery:96,body:'机身有 2 处细划痕',color:'浅色'},
    {id:'03',add:280,grade:99,battery:91,body:'机身无明显划痕',color:'深色'},
    {id:'04',add:430,grade:95,battery:90,body:'边框有 1 处磕碰',color:'浅色',large:true},
    {id:'05',add:590,grade:99,battery:98,body:'机身无明显划痕',color:'深色',large:true},
    {id:'06',add:740,grade:99,battery:100,body:'机身无明显划痕',color:'浅色',large:true}
  ];
  const units = models.flatMap((m,index)=>variants.map(v=>({
    ...v,id:`${m.id}-${v.id}`,model:m.id,capacity:v.large?(m.cap===64?256:m.cap*2):m.cap,
    price:m.base+v.add,scope:m.scope,screen:'屏幕完好',image:m.image,stock:true,
    repair:null,inspection:null, functionGrade:v.id==='01'?'C':v.id==='04'?'B':'A',
    warehouse:v.id!=='04',accessories:v.id==='02'||v.id==='05'?'charger':'cable',deliveryDays:v.id==='04'?4:v.id==='01'?3:2,
    privateRepair:v.id==='03'?null:v.id==='04'?true:false
  })));
  units.push({...units[0],id:'ip13pro-sold',price:1699,stock:false});
  for (const u of units) {
    if(u.model==='ip13pro' && u.id.endsWith('02')) {u.image='iphone13pro-silver.jpg';u.color='银色';}
    if(u.model==='ip13pro' && u.id.endsWith('01')) {u.grade=90;u.screen='屏幕有使用痕迹';u.color='远峰蓝色';}
    if(u.model==='ip14pro' && u.id.endsWith('04')) u.screen='屏幕有细划痕';
  }
  const campaigns={
    banner:{title:'iPhone 17 精选',tag:'本周精选',ids:units.filter(u=>u.model==='ip17'&&u.stock).map(u=>u.id)},
    low:{title:'低价爆款',tag:'精选低价',ids:['ip13-02','ip14-01','ip13pro-03','ipadair-02','macm1-01']},
    flash:{title:'限时秒杀',tag:'秒杀价',ids:['ipadair-01','ip16-02','ip15-04','ipadpro-02']}
  };
  // Theme pools are explicit examples, not verified photography / gaming capability claims.
  const themes=[
    {id:'budget',title:'两千元苹果手机',short:'两千元苹果',ids:units.filter(u=>u.stock&&models.find(m=>m.id===u.model).category==='iphone'&&u.price>=1800&&u.price<=2999).map(u=>u.id)},
    {id:'photo',title:'苹果拍照手机',short:'拍照手机',ids:units.filter(u=>u.stock&&['ip13pro','ip14pro','ip15pro'].includes(u.model)).map(u=>u.id)},
    {id:'battery',title:'电池健康90%+',short:'电池90%+',ids:units.filter(u=>u.stock&&u.battery>=90&&models.find(m=>m.id===u.model).category==='iphone').map(u=>u.id)},
    {id:'screen',title:'屏幕完美',short:'屏幕完美',ids:units.filter(u=>u.stock&&u.screen==='屏幕完好'&&models.find(m=>m.id===u.model).category==='iphone').map(u=>u.id)},
    {id:'repair',title:'无私修',short:'无私修',ids:units.filter(u=>u.stock&&u.privateRepair===false&&models.find(m=>m.id===u.model).category==='iphone').map(u=>u.id)},
    {id:'game',title:'主流游戏手机 / 平板',short:'游戏手机 / 平板',ids:['ip15-05','ip16-05','ipadpro-04','ip17-03']}
  ];
  return {models,units,campaigns,themes,hotModels:['ip13pro','ip14pro','ip15']};
})();
