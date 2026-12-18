SASUKE-WIRE - ملفات المصدر

1) ضع جميع الملفات في مجلد واحد مع الحفاظ على مجلد public إن وجد.
2) افتح config.js وضع رابط مشروع Supabase والمفتاح العام (publishable/anon) فقط.
3) لا تضع service_role أو أي مفتاح سري داخل ملفات الموقع.
4) ارفع المجلد إلى Cloudflare Pages بعد التأكد من إعداد Supabase.

الملفات تعتمد على مخطط Supabase الموجود في مشروعك:
- access_keys: id, key_code, duration_seconds, activated_at, expires_at, revoked, created_at
- site_settings: id, site_name, tagline, contact_email, logo_url, maintenance_mode
- RPC: get_public_settings(), redeem_access_key(p_key_code), is_current_user_admin()
- تسجيل دخول الإدارة عبر Supabase Auth، مع إدراج حساب المدير في admin_users.

تنبيه:
هذه ملفات واجهة الموقع. يجب أن تكون جداول Supabase ودوال SQL وسياسات RLS قد أُنشئت بشكل صحيح قبل النشر.
لا يوجد شعار مخصص مرفق؛ التصميم يستخدم حرف S مؤقتاً.
اختبر الموقع على رابط Preview قبل نشره للعامة.
