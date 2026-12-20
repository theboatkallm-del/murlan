# Murlan online

Loja shqiptare me letra për 4 lojtarë: me shokët online ose kundër kompjuterit.

## Si është ndërtuar

| Pjesa | Skedari | Çfarë bën |
|---|---|---|
| Rregullat | `shared/rules.js` | Kombinimet, krahasimi, lojtari kompjuter. I njëjti kod për serverin dhe faqen. |
| Dhoma | `server/room.js` | Mban lojën, kontrollon çdo hedhje, kohëmatësit, rilidhjen. |
| Serveri | `server/index.js` | Shërben faqen dhe lidhjet WebSocket. |
| Faqja | `public/` | Hyrja, dhoma e pritjes, tavolina. |
| Testi | `test/sim.js` | Luan 30 lojëra të plota me kompjuterë dhe kontrollon rregullat. |

Serveri është i vetmi që di të gjitha letrat. Çdo lojtar merr vetëm dorën e vet dhe numrin e letrave të të tjerëve.

## Ta nisësh në kompjuter

Duhet Node.js 18 ose më i ri.

```powershell
npm install
```

```powershell
npm start
```

Pastaj hap http://localhost:3000. Për të provuar disa lojtarë në të njëjtin kompjuter, hap një skedë te `http://localhost:3000` dhe një tjetër te `http://127.0.0.1:3000`.

```powershell
npm test
```

## Ta vendosësh në internet (Render, falas për fillim)

1. Hidhe këtë dosje në një depo në GitHub.
2. Te https://render.com krijo një **Web Service** dhe zgjidh depon.
3. Vendos:
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/health`
4. Render jep një adresë si `https://murlan.onrender.com`. Dërgoju shokëve atë adresë.

Kujdes: në planin falas të Render serveri fle pas 15 minutash pa lojtarë. Hapja e parë pas kësaj zgjat rreth një minutë. Dhomat mbahen në memorie, prandaj humbasin kur serveri rindizet.

Funksionon njësoj edhe në Railway, Fly.io ose çdo shërbim që nis `npm start` dhe jep portin te `PORT`.

## Aplikacioni Android

Dosja `mobile/` e mbështjell faqen e lojës me Capacitor. Aplikacioni lidhet me serverin në internet.

1. Te `mobile/server.json` vendos adresën e serverit, p.sh. `"url": "https://murlan.onrender.com"`.
2. Ngarkoje te GitHub. Skedari `.github/workflows/android.yml` e ndërton APK-në vetë te GitHub.
3. Te skeda **Actions** hap ndërtimin e fundit. Poshtë, te **Artifacts**, shkarko `murlan-apk`. Brenda është `app-debug.apk`, që instalohet në telefon.

| Skedari | Çfarë bën |
|---|---|
| `mobile/capacitor.config.json` | Emri i aplikacionit dhe identifikuesi `al.lojamurlan.app` |
| `mobile/build-www.mjs` | Kopjon faqen dhe shkruan `config.js` me adresën e serverit |
| `mobile/assets/logo.svg` | Ikona; kthehet në PNG dhe në të gjitha madhësitë gjatë ndërtimit |

Për Google Play duhet më vonë një version i nënshkruar (`.aab`) me çelësin tënd.
