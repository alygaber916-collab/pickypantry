# CHANGELOG — PickyPantry (Phase II)

## 2026-12-23 — دعم الموبايل والتشغيل بدون سيرفر PHP (GitHub Pages / Multi-Device)
| # | التعديل | الملفات |
|---|---------|---------|
| 1 | إضافة دعم تلقائي للتشغيل بدون PHP (يقرأ `data/recipes.json` + يحفظ الإضافات في `localStorage` + نسخة احتياطية مدمجة لو اتفتح `file://`) | `js/shared.js` |
| 2 | توليد وتحميل JSON و XML من المتصفح لو سيرفر PHP مش متاح | `js/data_view.js` |
| 3 | حفظ رسائل التواصل محليًا لو `api/contact.php` مش متاح بدل إظهار خطأ | `js/contact.js` |
| 4 | قائمة موبايل (Hamburger Menu) وتعديل استجابة كل الشاشات والـ Modals ونافذة تأكيد حذف داخل الصفحة بدل `confirm()` | `css/style.css`, `js/shared.js`, `js/recipe.js` |
| 5 | تحديث التوثيق وتعليمات التشغيل على الموبايل و GitHub Pages | `README.md`, `docs/DOCUMENTATION.md` |

## 2026-12-24 — إصلاحات ما قبل التسليم
| # | التعديل | الملفات |
|---|---------|---------|
| 1 | إضافة comments في كل صفحات XHTML الخمسة (بنفس ستايل Phase I) | `index.html`, `recipe.html`, `about.html`, `contact.html`, `data_view.html` |
| 2 | جدول الفريق بيتحول لكروت على الموبايل، فمبقاش فيه scroll بالعرض في About | `css/style.css` |
| 3 | Print Recipe بيطبع الوصفة المفتوحة بس | `css/style.css` |
| 4 | البحث بيقبل أكتر من مكون بفاصلة، والأكتر تطابقًا بيظهر الأول | `js/recipe.js` |
| 5 | تعديل نص `title` لخانتي البحث علشان يوضح الفاصلة | `index.html`, `recipe.html` |
| 6 | تحديث المتطلب رقم 2 | `docs/DOCUMENTATION.md` |

**لسه ناقص:** أسماء وأرقام الفريق في `about.html`.
