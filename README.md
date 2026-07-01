# Ologbon Lola Login Prototype

Protótipo em **Next.js + React + TypeScript** para a tela de login desktop da Ologbon com a avatar Lola e vídeo de introdução após o login.

## Telas incluídas

- `/login` — tela de login com a Lola em destaque.
- `/intro` — tela full-screen que roda o vídeo da Lola após o login.
- `/dashboard` — dashboard inicial do protótipo.

## Acesso de demonstração

```txt
E-mail: admin@ologbon.ai
Senha: 123456
```

## Como rodar localmente

```bash
npm install
npm run dev
```

Depois abra:

```txt
http://localhost:3000/login
```

Se a porta 3000 estiver em uso, o Next.js indicará automaticamente outra porta, como `http://localhost:3001`.

## Estrutura

```txt
app/
  login/page.tsx
  intro/page.tsx
  dashboard/page.tsx
  layout.tsx
  globals.css
components/
  OlogbonLogo.tsx
public/
  images/lola-login.png
  videos/lola-login1.mp4
```

## Observações

- Este protótipo usa login simulado no front-end.
- A autenticação real pode ser integrada depois com Supabase Auth, Auth.js, Microsoft Entra ID ou outro provedor.
- O vídeo roda automaticamente após o login. Caso o navegador bloqueie autoplay com som, a tela exibe um botão para iniciar a apresentação da Lola.
