# מטלת ההשלמה - MAKEUP.md

## משימה 2: ניתוב לעמוד פרטי גזע (`/breed/:name`) ועמוד 404

### איך לחיצה מובילה לעמוד
כאשר המשתמש לוחץ על כפתור המעבר לעמוד הגזע הנבחר ב-`ExplorerPage` (או על קישור ניווט), מופעלת פונקציית `navigate` מתוך `useNavigate` (המוגדרת ב-`src/router.tsx`, סביב `navigate` ב-`BrowserRouter` / `MemoryRouter`). פונקציה זו מעדכנת את הכתובת באמצעות `window.history.pushState` ומעדכנת את ה-`state` של הנתיב הנוכחי ב-`RouterContext` מבלי לרענן את הדף מחדש.

קומפוננטת `Routes` ב-`src/router.tsx` עוברת על רכיבי ה-`Route` שהוגדרו ב-`src/App.tsx` (`/` עבור `LandingPage`, `/explorer` עבור `ExplorerPage`, `/breed/:name` עבור `BreedDetailsPage`, ו-`*` עבור `NotFoundPage`). עבור `/breed/:name`, פונקציית `matchPath` מזהה את התבנית ומחלצת את הפרמטר `:name` (למשל `husky`). בתוך `BreedDetailsPage.tsx`, `useParams` קורא את `name`, ו-`useEffect` מפעיל `fetchBreedImages` כדי לשלוף ולהציג תמונות של הגזע. אם ה-URL אינו תואם לאף נתיב מוגדר, `Routes` מרנדרת את עמוד ה-404 (`NotFoundPage`).

*(עדכן כאן את מספרי השורות המדויקים לאחר ההדבקה: למשל `src/router.tsx` שורות `50-55` עבור `navigate`, `src/router.tsx` שורות `85-102` עבור `Routes`, `src/App.tsx` עבור הגדרת ה-`Route`s, ו-`src/pages/BreedDetailsPage.tsx` שורות `10-30` עבור קריאת `name` ושליפת התמונות).*

---

## משימה 3: TypeScript — `ExplorerPageProps` ו-`FavoriteButtonProps`

### מה מגדיר `ExplorerPageProps` (`ExplorerPage.tsx:10`)
`ExplorerPageProps` הוא `interface` ב-TypeScript שמגדיר את ה"חוזה" (הטיפוסים והשמות) של ה-`props` שמשתמשת בהם קומפוננטת `ExplorerPage`:
- `breedsMap: BreedsMap` — מילון של שמות גזעים למערך תתי-הגזעים שלהם.
- `loadingBreeds: boolean` — מציין האם רשימת הגזעים עדיין בטעינה.
- `error: string | null` — הודעת שגיאה אם הטעינה נכשלה, או `null` כשאין שגיאה.
- בנוסף, `favorites: string[]` ו-`onToggleFavorite: (breed: string) => void` לניהול הגזעים המועדפים.

### מה קורה אם מעבירים `prop` מטיפוס לא נכון
אם בקומפוננטת האב מעבירים `prop` מטיפוס שגוי (למשל `totalBreeds="108"` במקום `number`, או `onToggleFavorite="notAFunction"` במקום פונקציה), מהדר TypeScript (`tsc` / Vite / VS Code) מזהה את חוסר ההתאמה בזמן הקומפילציה/עריכה ומציג שגיאת טיפוסים (Type Error), מה שמונע באגים בזמן ריצה עוד לפני שהקוד עולה.

### `interface` ל-`props` של כפתור המועדפים (`FavoriteButton`)
```ts
export interface FavoriteButtonProps {
  breed: string;
  isFavorite: boolean;
  onToggleFavorite: (breed: string) => void;
}