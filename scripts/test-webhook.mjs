// Teste sem banco: simula compra do guia + 1 order bump, reembolso do bump.
process.env.DATABASE_URL='';
const {parseEvent}=await import('../lib/webhook.js');
const {grant,revoke,entitlements,recordEvent,isOwner,dashboardData}=await import('../lib/store.js');
const guide={event:'purchase_approved',data:{id:'ord1',status:'paid',customer:{email:'a@b.com'},product:{id:'2b97454f-5e0b-4a1f-b855-4151740a4f8f',name:'Natural Pharmacy'}}};
const bump={event:'purchase_approved',data:{id:'ord2',status:'paid',customer:{email:'a@b.com'},product:{id:'2118f037-9e56-4f2f-98ac-9daa3f8fe0ba',name:"The Elder's Daily Rituals"}}};
for(const body of [guide,bump,guide]) // guide repetido = idempotencia
 for(const o of parseEvent(body))await grant(o.email,o.items,o.orderId+':grant');
let owned=await entitlements('a@b.com');
console.assert(owned.includes('guide')&&owned.includes('bonus4'),'guia+bonus liberados');
console.assert(owned.includes('daily-rituals'),'bump comprado liberado');
console.assert(!owned.includes('healing-teas'),'bump nao comprado bloqueado');
const refund={event:'refund',data:{id:'ord2',status:'refunded',customer:{email:'a@b.com'},product:{id:'2118f037-9e56-4f2f-98ac-9daa3f8fe0ba'}}};
for(const o of parseEvent(refund))await revoke(o.email,o.items,o.orderId+':revoke');
owned=await entitlements('a@b.com');
console.assert(!owned.includes('daily-rituals')&&owned.includes('guide'),'reembolso bloqueia so o item');
console.log('OK: libera item por item, bloqueia nao comprado, reembolso seletivo, idempotente. Liberados:',owned.join(', '));

// Dashboard: eventos de login/download e agregados
process.env.OWNER_EMAIL='dono@exemplo.com';
console.assert(isOwner('DONO@exemplo.com'),'dono reconhecido');
console.assert(!isOwner('a@b.com'),'comprador nao e dono');
console.assert((await entitlements('dono@exemplo.com')).length===8,'dono ve tudo liberado');
await recordEvent('login','a@b.com');
await recordEvent('login','a@b.com');
await recordEvent('download','a@b.com','guide');
const d=await dashboardData();
console.assert(d.totalBuyers>=1&&d.totalLogins===2,'dashboard conta compradores e logins');
console.assert(d.purchases.guide===1&&d.purchases['daily-rituals']===1,'compras por produto');
console.assert(d.downloads.guide===1,'downloads por arquivo');
console.assert(d.totalRevokes===1&&d.revokes['daily-rituals']===1,'reembolsos/bloqueios');
const maria=d.buyers.find(b=>b.email==='a@b.com');
console.assert(maria&&maria.logins===2&&maria.lastLogin&&maria.firstPurchase,'comprador com ultimo acesso e data da compra');
const filtered=await dashboardData('a@b');
console.assert(filtered.buyers.every(b=>b.email.includes('a@b')),'busca por e-mail');
console.log('OK dashboard: dono, logins, compras, downloads, reembolsos, busca.');
