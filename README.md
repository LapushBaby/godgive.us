# Simply Learn English (godgive.us)

MEB ortaokul İngilizce çizgisiyle uyumlu, statik **Simply Learn English** sitesi: 6–7–8 üniteleri, LGS bölümü, oyunlar ve konuşma pratiği. Üyelik yok; çıktı tamamen statik (`dist/`), **Cloudflare Pages** ile uyumludur.

## Geliştirme

```bash
npm install
npm run dev
```

Varsayılan adres: [http://localhost:4321](http://localhost:4321)

## Üretim derlemesi

```bash
npm run build
npm run preview
```

Çıktı klasörü: `dist/`

## Cloudflare Pages + GitHub

1. Projeyi GitHub’a push edin.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Repo’yu seçin; ayarlar:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/` (veya monorepo kökü)
4. Node sürümü: `package.json` içindeki `engines.node` ile uyumlu bir ortam seçin (ör. 22.x).
5. Canlıya alındıktan sonra **Custom domains** üzerinden `godgive.us` ekleyin; DNS’i Cloudflare’e yönlendirin.

İsteğe bağlı CLI: `npx wrangler pages deploy dist --project-name=simply-learn-english`

## İçerik

- `content/grades/` — sınıf JSON dosyaları (üniteler, kelime, dinleme, gramer, roleplay)
- `content/lgs/` — LGS kelime ve örnek sorular
- `content/games/taboo.json` — Taboo kartları

Site URL’i `astro.config.mjs` içinde `site: 'https://godgive.us'` olarak ayarlıdır.
