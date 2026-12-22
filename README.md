# قوائم الأسعار

## 1. Firebase (مرة وحدة، على الخطة المجانية Spark)

1. افتح console.firebase.google.com واعمل مشروع جديد لهالبرنامج.
2. **Authentication** ثم Get started ثم **Email/Password** ثم Enable.
3. **Firestore Database** ثم Create database، واختر Production mode.
4. بـ Firestore افتح **Rules**، امسح الموجود، الصق محتوى `firestore.rules`، واضغط **Publish**.
5. **Project settings** ثم Your apps ثم أيقونة الويب `</>`، سجّل التطبيق وانسخ قيم `firebaseConfig`.
6. حط القيم بملف `firebase-config.js`.

## 2. GitHub

1. اعمل repository جديد، مثلاً `price-lists`.
2. **Add file** ثم **Upload files**، وارفع كل الملفات مع بعض (مش الـ zip نفسه). ما في مجلدات.
3. **Settings** ثم **Pages**: Source = Deploy from a branch، وBranch = main و / (root)، ثم Save.
4. بعد دقيقة أو اثنين بيطلع رابط البرنامج: `https://اسم-الحساب.github.io/price-lists/`

## 3. أول دخول

1. افتح الرابط واضغط **أول مرة: إنشاء حساب المدير**. أول حساب بيصير المدير، وما حدا غيره بيقدر يشوف البيانات. اعملها فوراً بعد ما تنشر.
2. من **الشركة** ثم **نسخة احتياطية** ثم **استرجاع نسخة**، ارفع ملف بياناتك.
3. بعدها بـ Firebase، من Authentication ثم Settings ثم User actions، شيل علامة Enable create (sign-up) إذا بدك تقفل إنشاء حسابات جديدة.

## 4. على الآيفون والآيباد

افتح الرابط بـ Safari، اضغط زر المشاركة، ثم **إضافة إلى الشاشة الرئيسية**. ادخل بنفس الإيميل وكلمة المرور على كل جهاز.

## الملفات

| الملف | شو بيعمل |
|---|---|
| `index.html` | البرنامج |
| `cloud.js` | تسجيل الدخول والربط مع Firestore |
| `firebase-config.js` | إعدادات مشروعك، وهو الوحيد اللي بتعدّله |
| `firestore.rules` | حماية البيانات، بتنسخه لـ Firebase |
| `sw.js` | فتح البرنامج بدون نت |
| `manifest.json` والصور | اسم وأيقونة التطبيق |

لتحديث البرنامج لاحقاً ارفع الملف الجديد مكان القديم. البيانات بـ Firestore ما بتتأثر.
