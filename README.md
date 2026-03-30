# Simply Learn English (godgive.us)

MEB ortaokul İngilizce çizgisiyle uyumlu, statik **Simply Learn English** sitesi: 6–7–8 üniteleri, LGS bölümü, oyunlar ve konuşma pratiği. Üyelik yok; çıktı tamamen statik (`dist/`), **Cloudflare Pages** ile uyumludur.

## GitHub’a yükleme (bu makinede)

SSH ile hesap doğrulandıysa (`git@github.com`), depo oluşturup push için:

1. [Classic PAT](https://github.com/settings/tokens) oluşturun: **repo** yetkisi.
2. Proje kökünde:

   ```bash
   export GITHUB_TOKEN=ghp_xxxxxxxx
   bash scripts/github-create-and-push.sh
   ```

   Script `LapushBaby/godgive.us` reposunu yoksa oluşturur ve `main` dalını push eder.

Uzak depo: `git@github.com:LapushBaby/godgive.us.git`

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

## Canlıya alma (Cloudflare Pages)

Proje adı: **`simply-learn-english`** (`package.json` içindeki `deploy:cf` script’i ile aynı).

### A) GitHub üzerinden (önerilen)

1. GitHub’da yeni bir repo oluşturun, yerelde: `git remote add origin …` ve `git push -u origin main`.
2. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Repo’yu seçin; ayarlar:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/`
   - **Environment variable (opsiyonel):** `NODE_VERSION` = `22` (veya `.nvmrc` ile uyumlu sürüm)
4. İlk deploy’dan sonra **Custom domains** → `godgive.us` ekleyin; alan adı Cloudflare’de ise DNS otomatik tamamlanır.

### B) Komut satırından (tek seferlik veya CI)

1. [API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/) oluşturun: **Account** → **Cloudflare Pages** → **Edit** (ve gerekirse **Account Settings** → **Read**).
2. Terminalde (token’ı paylaşmayın):

   ```bash
   export CLOUDFLARE_API_TOKEN="buraya_token"
   npm run deploy:cf
   ```

   İlk kez proje yoksa Cloudflare arayüzünden bir **Pages** projesi oluşturup adını `simply-learn-english` yapın veya `wrangler pages project create simply-learn-english` ile oluşturun.

### C) GitHub Actions (otomatik deploy)

`.github/workflows/deploy-cloudflare-pages.yml` dosyası `main` / `master` push’unda deploy dener. Repo **Settings → Secrets and variables → Actions** içinde şunları ekleyin:

- `CLOUDFLARE_API_TOKEN` — yukarıdaki token
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare hesap özeti sayfasındaki **Account ID**

## Cloudflare Pages + GitHub (İngilizce özet)

1. Projeyi GitHub’a push edin.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Repo’yu seçin; ayarlar:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/` (veya monorepo kökü)
4. Node sürümü: `package.json` içindeki `engines.node` ile uyumlu bir ortam seçin (ör. 22.x).
5. Canlıya alındıktan sonra **Custom domains** üzerinden `godgive.us` ekleyin; DNS’i Cloudflare’e yönlendirin.

İsteğe bağlı CLI: `npm run deploy:cf` veya `npx wrangler pages deploy dist --project-name=simply-learn-english`

## İçerik

- `content/grades/` — sınıf JSON dosyaları (üniteler, kelime, dinleme, gramer, roleplay)
- `content/lgs/` — LGS kelime ve örnek sorular
- `content/games/taboo.json` — Taboo kartları

Site URL’i `astro.config.mjs` içinde `site: 'https://godgive.us'` olarak ayarlıdır.
