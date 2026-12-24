# Trip Planner & CHECKLIST

เว็บแอปจัดตารางทริปท่องเที่ยว เช็กลิสต์กระเป๋า และบันทึกค่าใช้จ่าย เชื่อมต่อฐานข้อมูล Supabase

## โครงสร้างไฟล์
- `index.html` — โครงสร้างหน้าจอหลักและแถบนำทาง 5 เมนู
- `css/style.css` — Design System โทนสว่าง–รอยัลบลู รองรับหน้าจอมือถือ
- `js/config.js` — ตั้งค่า Supabase Project URL และ `anon public` key
- `js/app.js` — ตรรกะการอ่าน/เพิ่ม/แก้ไข/ลบข้อมูล
- `schema.sql` — สคริปต์สร้าง 3 ตาราง (`trips`, `trip_items`, `expenses`) และข้อมูลตัวอย่าง