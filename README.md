# TIPPMIX AI – első verzió

## GitHub Pages telepítés
1. Hozz létre egy új, nyilvános GitHub repository-t `tippmix-ai` néven.
2. Töltsd fel a repository gyökerébe az `index.html`, `style.css`, `app.js` fájlokat.
3. GitHub → Settings → Pages.
4. Build and deployment: Deploy from a branch.
5. Branch: `main`, folder: `/ (root)`, majd Save.
6. Néhány perc múlva a GitHub megadja az oldal címét.

## Mit tud ez a verzió?
- Kézi mérkőzésadatok megadása.
- Egyszerű Poisson-alapú gól- és 1X2 becslés.
- Kombinált tipplista és másolás.
- Reszponzív, magyar nyelvű felület.

## Fontos korlátok
Ez egy kliensoldali prototípus. Nem tölt le automatikus mérkőzésadatokat vagy oddsokat, és nem használ külső AI szolgáltatást. A becslés csak a felhasználó által megadott adatokra épül. API-kulcsot ne tegyél a frontend fájlokba vagy nyilvános GitHub repository-ba. Éles adatkapcsolathoz külön backend/proxy szükséges.

A százalékok modellbecslések, nem garantált találati esélyek. A múltbeli vagy megadott statisztika nem biztosít jövőbeli eredményt.
