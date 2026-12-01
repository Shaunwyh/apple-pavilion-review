/* Inventory, inspection, channel membership and promotions are review fixtures.
 * nearNew is a sample channel assignment, not a grade or battery threshold. */
window.CATALOG=[
{id:'p15-99',name:'iPhone 15',cat:'phone',config:'256GB · 黑色',capacity:256,grade:99,func:'A',battery:98,price:3389,image:'devices/ip15.svg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:0,gen:15,quality:true,nearNew:true},
{id:'air5-99',name:'iPad Air 5',cat:'tablet',config:'256GB · Wi-Fi',capacity:256,grade:99,func:'A',battery:96,price:2689,image:'devices/ipadair.svg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:8,gen:5,quality:true},
{id:'macm2-99',name:'MacBook Air M2',short:'MacBook Air M2',cat:'mac',config:'16GB + 512GB',capacity:512,grade:99,func:'A',battery:97,price:4799,image:'devices/macm2.svg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:16,gen:2,quality:true,nearNew:true},
{id:'p13-95',name:'iPhone 13',cat:'phone',config:'128GB · 蓝色',capacity:128,grade:95,func:'A',battery:89,price:1899,reference:2099,promo:'flash',image:'devices/ip13.svg',screen:'屏幕无明显划痕',body:'边框细划痕',memory:0,gen:13},
{id:'p14-95',name:'iPhone 14',cat:'phone',config:'256GB · 紫色',capacity:256,grade:95,func:'A',battery:92,price:2399,reference:2599,promo:'low',image:'devices/ip14.svg',screen:'屏幕无明显划痕',body:'边框有使用痕迹',memory:0,gen:14},
{id:'air5-95',name:'iPad Air 5',cat:'tablet',config:'64GB · Wi-Fi',capacity:64,grade:95,func:'A',battery:91,price:1999,reference:2199,promo:'flash',image:'devices/ipadair.svg',screen:'屏幕细划痕',body:'背板细划痕',memory:8,gen:5},
{id:'p13pro-95',name:'iPhone 13 Pro',cat:'phone',config:'256GB · 远峰蓝',capacity:256,grade:95,func:'A',battery:90,price:2499,image:'iphone13pro-blue.jpg',screen:'屏幕无明显划痕',body:'边框细划痕',memory:0,gen:13},
{id:'p14pro-99',name:'iPhone 14 Pro',cat:'phone',config:'256GB · 银色',capacity:256,grade:99,func:'A',battery:96,price:3299,image:'iphone14pro.jpg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:0,gen:14,quality:true},
{id:'p15-95',name:'iPhone 15',cat:'phone',config:'128GB · 蓝色',capacity:128,grade:95,func:'A',battery:90,price:2799,reference:2999,promo:'low',image:'devices/ip15.svg',screen:'屏幕无明显划痕',body:'边框细划痕',memory:0,gen:15},
{id:'p13-99',name:'iPhone 13',cat:'phone',config:'256GB · 白色',capacity:256,grade:99,func:'A',battery:97,price:2389,image:'devices/ip13.svg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:0,gen:13,quality:true},
{id:'macm1-95',name:'MacBook Air M1',cat:'mac',config:'16GB + 512GB',capacity:512,grade:95,func:'A',battery:90,price:3599,reference:3799,promo:'flash',image:'devices/macm1.svg',screen:'屏幕无明显划痕',body:'边框轻微磕碰',memory:16,gen:1},
{id:'macm2-95',name:'MacBook Air M2',cat:'mac',config:'8GB + 256GB',capacity:256,grade:95,func:'A',battery:92,price:3899,image:'devices/macm2.svg',screen:'屏幕无明显划痕',body:'机身细划痕',memory:8,gen:2},
{id:'macm2-24',name:'MacBook Air M2',cat:'mac',config:'24GB + 512GB',capacity:512,grade:95,func:'A',battery:94,price:5899,image:'devices/macm2.svg',screen:'屏幕无明显划痕',body:'机身细划痕',memory:24,gen:2},
{id:'ipadpro-99',name:'iPad Pro 2024',cat:'tablet',config:'256GB · Wi-Fi',capacity:256,grade:99,func:'A',battery:98,price:4299,image:'devices/ipadpro.svg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:8,gen:7,quality:true},
{id:'p16-99',name:'iPhone 16',cat:'phone',config:'256GB · 蓝色',capacity:256,grade:99,func:'A',battery:98,price:4199,image:'devices/ip16.svg',screen:'屏幕无明显划痕',body:'机身无明显划痕',memory:0,gen:16,quality:true,nearNew:true},
{id:'pods-pro2',name:'AirPods Pro 2',cat:'audio',config:'USB-C 版 · 白色',capacity:0,grade:95,func:'A',battery:null,price:899,reference:999,promo:'low',image:'airpods.svg',screen:'不适用',body:'充电盒细划痕',feature:'主动降噪',compat:['iphone15','iphone13','ipadair5'],compatNote:'蓝牙音频可连接；完整功能需核对系统版本'},
{id:'pods2',name:'AirPods 2',cat:'audio',config:'标准充电盒 · 白色',capacity:0,grade:95,func:'A',battery:null,price:399,image:'airpods.svg',screen:'不适用',body:'充电盒使用痕迹',feature:'日常通话',compat:['iphone15','iphone13','ipadair5'],compatNote:'蓝牙音频可连接；无主动降噪'},
{id:'watch-se',name:'Watch SE 2',cat:'watch',config:'40mm · GPS',capacity:0,grade:95,func:'A',battery:92,price:799,image:'watch.svg',screen:'屏幕无明显划痕',body:'表框细划痕',feature:'运动记录',compat:['iphone15','iphone13'],compatNote:'样例为 watchOS 10，需 iPhone XS 或更新及 iOS 17+'},
{id:'watch9',name:'Watch Series 9',cat:'watch',config:'41mm · GPS',capacity:0,grade:99,func:'A',battery:97,price:1399,image:'watch.svg',screen:'屏幕无明显划痕',body:'表框无明显划痕',feature:'全天候显示',compat:['iphone15','iphone13'],compatNote:'样例为 watchOS 10，需 iPhone XS 或更新及 iOS 17+',quality:true},
{id:'pencil2',name:'Apple Pencil 2',cat:'pencil',config:'第二代 · 白色',capacity:0,grade:95,func:'A',battery:null,price:459,image:'pencil.svg',screen:'不适用',body:'笔身细划痕',feature:'手写笔记',compat:['ipadair5'],compatNote:'样例匹配 iPad Air 第5代；其他型号需另核对'}
].map((u,i)=>({...u,stock:true,warehouse:i%4!==3}));
