# Área de Membros — Natural Pharmacy

Área de membros própria, conectada à Cakto por webhook. O comprador entra com o
e-mail da compra (link mágico, sem senha), clica e baixa. Cada order bump só
libera com a compra individual dele confirmada na Cakto; reembolso bloqueia só
aquele item.

## Rodar local (demo, sem banco)
```bash
npm install
cp .env.example .env.local
npm run dev
```
Abra http://localhost:3000, entre com `demo@naturalpharmacy.local` — o link de
acesso aparece no terminal do servidor (modo dev). Na demo, guia + bônus + 1
extra aparecem liberados e 2 extras bloqueados, para ver os dois estados.

Teste do webhook (libera/bloqueia item por item, idempotência):
```bash
npm test
```

## Publicar: GitHub + Vercel
1. Suba esta pasta para um repositório no GitHub (sem `.env.local`, sem PDFs —
   o `.gitignore` já bloqueia).
2. Na Vercel: **Add New → Project → Import** o repositório. Framework: Next.js
   (detectado sozinho). Deploy.
3. Banco gratuito: na Vercel, **Storage → Create Database → Neon (Postgres)**,
   conecte ao projeto — isso cria a variável `DATABASE_URL`. Depois rode o SQL
   de `db/schema.sql` no console do Neon (uma vez).
4. Cadastre as variáveis de ambiente (abaixo) em **Settings → Environment
   Variables** e faça um novo deploy.
5. PDFs privados: suba os 8 PDFs num storage privado (Vercel Blob privado, S3
   etc.) e cole a URL de cada um nas variáveis `FILE_URL_*`. Nunca coloque PDF
   no GitHub nem em link público solto: o download só acontece logado e com
   compra confirmada, e a URL privada nunca é revelada ao comprador (o servidor
   busca o arquivo e entrega).
6. E-mail do link de acesso: crie conta gratuita no Resend, verifique seu
   domínio e cadastre `RESEND_API_KEY` e `EMAIL_FROM`. Sem isso, o link só
   aparece no log do servidor.

## Variáveis de ambiente
Veja `.env.example`. Obrigatórias em produção: `DATABASE_URL`, `SESSION_SECRET`
(frase longa e aleatória), `CAKTO_WEBHOOK_SECRET`, `APP_URL` (URL final da
área, ex.: https://membros.seudominio.com), `RESEND_API_KEY`, `EMAIL_FROM`,
`FILE_URL_*` (8 PDFs), `BLOB_READ_WRITE_TOKEN` (se usar Vercel Blob privado) e `BUY_URL_*` (checkout **individual** de cada extra — não o checkout do guia, senão quem já comprou o guia não consegue comprar só o extra).
Os `CAKTO_PRODUCT_*` já vêm com os IDs conhecidos; confira no painel.

## Conectar na Cakto (webhook)
1. Painel Cakto → **Integrações → Webhooks → Criar Novo Webhook**.
2. Nome: `Área de Membros Natural Pharmacy`.
3. URL de destino: `https://SUA-AREA.vercel.app/api/webhooks/cakto`
   (troque pelo seu domínio quando tiver).
4. Produtos: marque o guia principal **e os 3 order bumps**.
5. Eventos: compra aprovada (`purchase_approved`), reembolso (`refund`) e
   chargeback (`chargeback`).
6. Chave secreta: gere/copie e cole na Vercel como `CAKTO_WEBHOOK_SECRET`
   (novo deploy depois).
7. Use **Testar Webhook** no painel e confira a resposta `{"ok":true}`.

## Como a liberação funciona
- Compra aprovada do guia → libera guia + 4 bônus para aquele e-mail.
- Compra aprovada de um order bump → libera só ele. Os outros extras seguem
  bloqueados, com preço e botão laranja de compra.
- Reembolso/chargeback → bloqueia só o item reembolsado.
- Pedido repetido não duplica nada (idempotência pelo id do pedido).
- A assinatura HMAC da Cakto é validada: aviso falso é recusado.

## Segurança (já no código)
- Em produção, sem `SESSION_SECRET` ou sem `CAKTO_WEBHOOK_SECRET` a área recusa
  operar em vez de aceitar qualquer um. Cadastre os dois antes do deploy final.
- A assinatura do webhook é validada no formato documentado pela Cakto
  (`X-Cakto-Signature: v1=<hmac>` sobre `timestamp.corpo`), com o `secret` do
  corpo conferido também.

## Teste de ponta a ponta
Faça uma compra de teste (ou use o webhook de teste), entre na área com o
e-mail da compra e confira: liberado baixa, não comprado fica bloqueado.

## Dashboard do dono
Cadastre `OWNER_EMAIL` com o seu e-mail (o Gmail que você usa). Entrando na
área com esse e-mail, você cai direto em `/dashboard` e vê o link
**Dashboard** no menu — comprador comum nunca vê essa tela (a rota é protegida
no servidor e devolve quem não é dono para a biblioteca). O dono também entra
com tudo liberado, sem precisar comprar de si mesmo.

O dashboard mostra, em português: total de compradores, entradas na área,
downloads e bloqueios/reembolsos; compras por produto (guia e cada extra);
downloads por arquivo; lista de compradores com e-mail, produtos liberados,
data da compra, último acesso, nº de logins e downloads, com busca por
e-mail; e a atividade recente. Login, download, liberação e bloqueio via
webhook são registrados na tabela `events` do banco (rode `db/schema.sql` de
novo se o banco já existia — ele só adiciona o que falta). No modo demo sem
banco, o dashboard mostra compradores de exemplo, marcados como demo, e o
e-mail demo enxerga o dashboard enquanto `OWNER_EMAIL` estiver vazio.

## v4 — design aprovado
Login split, biblioteca (hero, bônus, extras) e dashboard reestilizados no design aprovado. Sem mudanca de funcionamento, env vars ou banco.
