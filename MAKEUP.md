# MAKEUP — תיעוד שינויים, ניתוב, TypeScript ובדיקות (DogCEO Explorer TS)

## 1. סקירה כללית
פרויקט **DogCEO Explorer** בנוי ב-**React 18**, **TypeScript**, **Vite** ו-**Vitest**, ומתחבר ל-Dog CEO API לצורך הצגת גזעים, תתי-גזעים וגלריות תמונות.

## 2. ניתוב (Routing) ו-404 Fallback
* הראוטים המרכזיים מוגדרים ב-`src/App.tsx`:
  * `/` — דף הנחיתה (`LandingPage`), מקבל `totalBreeds`, `totalSubBreeds` ו-`loading`.
  * `/explorer` — קטלוג הגזעים והלשוניות (`ExplorerPage`), מקבל `breedsMap`, `loadingBreeds`, `error`, `favorites` ו-`onToggleFavorite`.
  * `/breed/:name` — עמוד פרטי גזע (`BreedDetailsPage`). קיימת הגדרה **אחת בלבד** של הראוט ללא props עודפים.
  * Fallback ל-404 — הפניה ל-`NotFoundPage` עבור נתיבים שאינם קיימים.
* **הערה על התאמת שם הפרמטר:** יש לוודא שב-`src/App.tsx` מוגדר `:name` (ולא `:breed`) כך שיתאים לקריאת `useParams<{ name: string }>()` ב-`src/pages/BreedDetailsPage.tsx`.

### איך לחיצה מובילה לעמוד פרטי הגזע (זרימת הניווט)
1. **טריגר לחיצה (`src/pages/ExplorerPage.tsx`):** לחיצה על כפתור המעבר לגזע (למשל `"עמוד הגזע (boxer)"`) מפעילה `navigate('/breed/boxer')` ומשנה את ה-URL.
2. **זיהוי הנתיב (`src/App.tsx`, שורה 111):** הראוטר מתאים את הנתיב ל-`<Route path="/breed/:name" element={<BreedDetailsPage />} />` ומרנדר את `BreedDetailsPage`.
3. **קריאת הפרמטר וטעינת התמונות (`src/pages/BreedDetailsPage.tsx`, שורות 6–28):** `useParams<{ name: string }>()` שולף את שם הגזע מה-URL, ובתוך `useEffect` מתבצעת קריאה ל-`fetchBreedImages(name.toLowerCase(), '', 8)` להצגת התמונות מה-API.
4. **עמוד 404 (`src/App.tsx` ו-`src/pages/NotFoundPage.tsx`):** פנייה לנתיב שאינו תואם אף `<Route>` נופלת לראוט ה-fallback ומציגה את `NotFoundPage`.

## 3. יישור Props וטיפוסים ב-TypeScript (`TS2322` / `TS2552`)
* **`LandingPage` (`src/pages/LandingPage.tsx`):** מגדיר `LandingPageProps` עם `totalBreeds: number`, `totalSubBreeds: number` ו-`loading: boolean`. אין להשאיר בתוכו חישובי `useMemo` שתלויים ב-`breedsMap`.
* **`App` (`src/App.tsx`):** מחשב בתוך הקומפוננטה גם `totalBreeds` וגם `totalSubBreeds` באמצעות `useMemo` על בסיס `breedsMap`.
* **`BreedDetailsPage` (`src/pages/BreedDetailsPage.tsx`):** אינו מקבל props חיצוניים, ולכן הראוט שלו ב-`src/App.tsx` נקי מ-`breedsMap`, `loadingBreeds`, `favorites` ו-`onToggleFavorite`.
* **סגירת JSX ב-`src/App.tsx`:** הוסרו כפילויות של ראוט `/breed/:breed` ותגים/סוגריים יתומים (`}` ו-`/>`) לאחר מחיקת הראוט הכפול.

## 4. תצורת בדיקות Vitest ויישור סלקטורים
* ב-`vite.config.ts` / `vitest.config.ts` מוגדר `setupFiles` באמצעות `path.resolve(__dirname, 'src/tests/setup.ts')` כדי למנוע חיפוש שגוי בתיקיית האב.
* ב-`src/tests/App.test.tsx` הסלקטורים מותאמים ל-DOM הנוכחי:
  * `role="tablist"` עם השם `/קטגוריות גזעים/i` (או עדכון ה-`aria-label` ב-`ExplorerPage`).
  * בדיקת כותרת הגזע הפעיל מתוך `.gallery-toolbar h2` (או הוספת `.selected-breed-title` לקומפוננטה).

## 5. סנכרון Git ו-Push ל-`origin/main`
כאשר `main` המקומי ו-`origin/main` מפוצלים:

```powershell
git fetch origin
git log --oneline origin/main..HEAD
git log --oneline HEAD..origin/main