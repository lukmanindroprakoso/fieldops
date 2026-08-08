# PROJECT 2 — FieldOps

### Job Dispatch & Invoicing System untuk Home Services

**Target segmen:** Home services/contractors (fixed median $900 — tertinggi di dataset, jauh di atas median global $300) **Estimasi build:** 4–5 hari **Automation stack:** n8n (versi utama) \+ Make.com (flow inti diduplikasi) **Positioning value:** dari request masuk sampai invoice terbayar, tanpa admin manual.

## Konteks klien

Perusahaan jasa AC/plumbing dengan 8 teknisi lapangan. Request masuk lewat telepon dan WhatsApp, dicatat di spreadsheet. Penjadwalan manual, sering bentrok. Invoice dibuat belakangan, sering telat atau lupa. Owner tidak tahu revenue per teknisi.

Ini project paling "berat teknis" dari tiga ini — dan di situlah nilainya. API integration muncul di 54,2% job segmen ini.

## Base schema

**Table: Jobs** | Field | Type | Catatan | |---|---|---| | Job ID | Autonumber | | | Customer | Link → Customers | | | Service Type | Single select | Instalasi, Perbaikan, Maintenance, Emergency | | Description | Long text | | | Priority | Single select | Emergency, Normal, Scheduled | | Status | Single select | Requested, Scheduled, En Route, In Progress, Completed, Invoiced, Paid, Cancelled | | Assigned Technician | Link → Technicians | | | Scheduled Date | Date (with time) | | | Duration Estimate (hr) | Number | | | Started At / Completed At | Date (with time) | Diisi teknisi dari mobile | | Actual Duration | Formula | | | Materials Used | Link → Materials | Multiple | | Materials Cost | Rollup (sum) | | | Labor Cost | Formula | `Actual Duration × Technician Hourly Rate` | | Total Amount | Formula | Materials \+ Labor \+ Service Fee | | Invoice | Link → Invoices | | | Photos Before / After | Attachment | Bukti kerja, penting untuk dispute | | Customer Signature | Attachment | | | Rating | Rating (1–5) | |

**Table: Customers** — Name, Phone, Email, Address, Coordinates (untuk routing), Customer Type (Residential/Commercial), Jobs (link), Lifetime Value (rollup), Last Service Date

**Table: Technicians** — Name, Phone, Skills (multi-select: AC/Plumbing/Electrical), Hourly Rate, Service Area, Is Available, Jobs Today (count), Utilization Rate (formula)

**Table: Materials** — Name, SKU, Unit Cost, Stock Qty, Reorder Point, Supplier

**Table: Invoices** — Invoice Number, Job (link), Customer (link), Amount, Status (Draft/Sent/Paid/Overdue), Stripe Payment Link, Sent At, Paid At, Days Outstanding (formula)

**Table: Availability Slots** — Technician (link), Date, Start Time, End Time, Is Booked

## Automation flows

**Flow 1 — Job Request Intake** *(trigger: webhook dari form / WhatsApp)*

1. Terima request (nama, alamat, jenis servis, deskripsi, urgensi)  
2. Cek Customers by phone → kalau baru, buat record baru; kalau lama, link ke existing  
3. Buat record Jobs, Status \= Requested  
4. **Skill matching:** filter Technicians yang punya skill sesuai Service Type dan available  
5. **API call ke Google Distance Matrix** — hitung jarak dari lokasi teknisi ke alamat customer  
6. Ranking teknisi: skill match → jarak terdekat → beban kerja paling ringan  
7. Cek Availability Slots teknisi terpilih, cari slot kosong terdekat  
8. Kalau Priority \= Emergency → cari slot dalam 2 jam, bypass antrian, notify teknisi via WhatsApp langsung  
9. Kirim proposal jadwal ke customer via WhatsApp: "Teknisi \[Nama\] bisa datang \[Tanggal, Jam\]. Balas YA untuk konfirmasi."

**Flow 2 — Confirmation & Calendar Sync** *(trigger: customer balas YA)*

1. Update Job: Status \= Scheduled, Scheduled Date terisi  
2. Tandai Availability Slot \= Booked  
3. **Create event di Google Calendar teknisi** (judul, alamat, deskripsi, link ke Airtable record)  
4. Kirim konfirmasi ke customer: alamat teknisi akan datang, nama teknisi, foto teknisi, estimasi biaya  
5. Reminder H-1 dan H-2jam otomatis ke customer dan teknisi

**Flow 3 — Job Execution** *(trigger: status change dari Interface mobile teknisi)*

1. Teknisi tap "En Route" → WhatsApp otomatis ke customer: "Teknisi dalam perjalanan, estimasi tiba 20 menit"  
2. Teknisi tap "In Progress" → Started At tercatat  
3. Teknisi input materials used dari dropdown → stok di table Materials otomatis berkurang  
4. Teknisi upload foto before/after \+ tanda tangan customer  
5. Teknisi tap "Completed" → Completed At tercatat, Total Amount dihitung otomatis

**Flow 4 — Auto Invoice & Payment** *(trigger: Status \= Completed)*

1. Generate Invoice Number (format: INV-YYYYMM-XXX)  
2. **API call ke Stripe** → buat Payment Link sejumlah Total Amount  
3. Generate PDF invoice (via n8n / Docs template) dengan rincian: labor, materials, foto before-after  
4. Kirim invoice ke customer via email \+ WhatsApp, dengan tombol bayar  
5. Update Job Status \= Invoiced  
6. **Stripe webhook** → saat payment success, update Invoice Status \= Paid, Job Status \= Paid, kirim receipt otomatis

**Flow 5 — Overdue Chasing** *(trigger: scheduled harian)*

1. Query Invoices: Status \= Sent, Days Outstanding \> 7  
2. Kirim reminder polite ke customer  
3. Hari ke-14 → reminder \+ notify owner  
4. Hari ke-30 → escalate, flag di dashboard

**Flow 6 — Inventory Reorder** *(trigger: Materials stock berubah)*

1. Kalau `Stock Qty <= Reorder Point` → kirim email ke supplier \+ notify owner  
2. Log ke table Purchase Orders

## Interfaces (wajib)

**Interface A — Technician Mobile View** (dirancang untuk layar HP)

- List job hari ini, urut waktu  
- Tombol besar: En Route / Start / Complete  
- Form input materials \+ upload foto \+ signature pad  
- Tap alamat → buka Google Maps

**Interface B — Dispatcher Board**

- Calendar view: semua job, warna by technician  
- Drag-drop untuk reschedule (trigger recalculate)  
- Panel: unassigned jobs, emergency queue

**Interface C — Owner Dashboard**

- Revenue: hari ini / minggu ini / bulan ini  
- Outstanding invoices (dengan aging: 0–7, 8–14, 15–30, 30+ hari)  
- Technician utilization rate \+ revenue per technician  
- Avg job completion time, customer rating average  
- Low stock alerts

## Proof yang harus direkam

- Loom end-to-end penuh: request masuk → auto-assign → konfirmasi WhatsApp → teknisi selesai di mobile view → invoice Stripe terkirim → bayar → status update otomatis. Ini "money shot" portofolio.  
- Screenshot: technician mobile view, dispatcher calendar, owner dashboard  
- Diagram: n8n canvas (tunjukkan branch emergency vs normal)  
- Angka klaim: "Waktu admin per job turun dari 25 menit jadi 0\. Invoice terkirim dalam 60 detik setelah job selesai."

## Keyword Upwork yang di-target

`Airtable` `n8n` `Make.com` `Stripe API` `Google Calendar API` `Field Service Management` `Job Dispatch` `Invoice Automation` `API Integration` `Inventory Management`

---

