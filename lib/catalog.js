export const ITEMS=[
 {id:'guide',kind:'main',title:'Natural Pharmacy',sub:'210 Medicinal Plant Recipes for Everyday Well-Being',img:'/mockups/guide.webp',file:'natural-pharmacy-guide.pdf'},
 {id:'bonus1',kind:'bonus',title:'The Healing Backyard',sub:'25 Medicinal Plants to Grow at Home',img:'/mockups/bonus1.webp',file:'bonus1.pdf'},
 {id:'bonus2',kind:'bonus',title:'Sleep Like a Baby',sub:'The Golden Ritual at 7 PM',img:'/mockups/bonus2.webp',file:'bonus2.pdf'},
 {id:'bonus3',kind:'bonus',title:'7 Days to Debloat',sub:'Practical Plan + Ready-to-Go Shopping List',img:'/mockups/bonus3.webp',file:'bonus3.pdf'},
 {id:'bonus4',kind:'bonus',title:"Can It or Can't It?",sub:'The Plant Safety Traffic Light',img:'/mockups/bonus4.webp',file:'bonus4.pdf'},
 {id:'daily-rituals',kind:'extra',title:"The Elder's Daily Rituals",sub:'30 Morning and Night Routines',price:'US$9.90',buyEnv:'BUY_URL_DAILY_RITUALS',file:'daily-rituals.pdf'},
 {id:'healing-teas',kind:'extra',title:'50 Healing Teas',sub:'For Every Discomfort',price:'US$7.90',buyEnv:'BUY_URL_HEALING_TEAS',file:'healing-teas.pdf'},
 {id:'village-pantry',kind:'extra',title:'The Village Pantry',sub:'40 Natural Swaps for Your Kitchen',price:'US$7.90',buyEnv:'BUY_URL_VILLAGE_PANTRY',file:'village-pantry.pdf'},
];
export const GUIDE_ITEMS=['guide','bonus1','bonus2','bonus3','bonus4'];
export function productMap(env=process.env){return{
 [env.CAKTO_PRODUCT_GUIDE||'2b97454f-5e0b-4a1f-b855-4151740a4f8f']:GUIDE_ITEMS,
 [env.CAKTO_PRODUCT_DAILY_RITUALS||'2118f037-9e56-4f2f-98ac-9daa3f8fe0ba']:['daily-rituals'],
 [env.CAKTO_PRODUCT_HEALING_TEAS||'1e27ed42-6f05-4215-8bbc-6cd5805d3d55']:['healing-teas'],
 [env.CAKTO_PRODUCT_VILLAGE_PANTRY||'542bee8a-054c-43ce-91fc-c251cc32395d']:['village-pantry'],
};}
const NAMES={'natural pharmacy':GUIDE_ITEMS,"the elder's daily rituals":['daily-rituals'],'50 healing teas':['healing-teas'],'the village pantry':['village-pantry']};
export function itemsForProduct(product,env=process.env){
 if(!product)return[];
 const map=productMap(env);
 if(product.id&&map[product.id])return map[product.id];
 const name=(product.name||'').toLowerCase();
 for(const k in NAMES)if(name.includes(k))return NAMES[k];
 return[];
}
