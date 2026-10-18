# Security Specification & Test Payloads for Shiva Ranjani Speech & Hearing Clinic

## 1. Data Invariants
- An appointment cannot be booked without valid patient contact info, valid test type ('PTA', 'IA', 'BERA', etc.), fee, date, timeSlot, and status ('Pending', 'Confirmed', 'Completed', 'Cancelled').
- Non-admin users can only view their own appointments, product orders, and servicing requests.
- Administrators (identified via `/admins/{uid}` or authenticated admin email `RahulGodumala@gmail.com`) have full authorization to confirm, reschedule, update statuses, add clinical notes, and manage the income ledger.
- A patient can cancel their own pending appointment, but cannot mark it as 'Confirmed' or 'Completed' (preventing unauthorized financial fraud).
- All string and ID fields are strictly constrained in length to protect against denial-of-wallet resource attacks.
- Sensitive user profiles are isolated so unauthenticated users cannot scrape patient names, phones, or medical audiology notes.

## 2. The Dirty Dozen Payloads (Designed to Break Security)
1. **Unauthenticated Read of All Patient Appointments**: Anonymous attacker tries to read `/appointments`. (Must return PERMISSION_DENIED).
2. **Patient Elevating Appointment to 'Completed'**: Patient attempts update setting `status: 'Completed'` without paying or staff verification. (Must return PERMISSION_DENIED).
3. **Ghost Field Injection Attack**: Attacker submits appointment with shadow key `isVipFreePass: true`. (Must return PERMISSION_DENIED).
4. **Huge String Denial-of-Wallet Attack**: Attacker injects a 500KB string into `patientName` or `notes`. (Must return PERMISSION_DENIED).
5. **Path Variable ID Poisoning**: Attacker uses a 2KB junk character string as `{appointmentId}`. (Must return PERMISSION_DENIED).
6. **Cross-User Data Scraping**: Customer A attempts to read Customer B's order `/orders/ORD-999`. (Must return PERMISSION_DENIED).
7. **Cross-User Servicing Tampering**: Customer A attempts to update Customer B's repair ticket. (Must return PERMISSION_DENIED).
8. **Self-Assigning Admin Role**: Standard user writes `role: 'admin'` to `/users/{userId}` or writes document to `/admins/{userId}`. (Must return PERMISSION_DENIED).
9. **Tampering with Immutable Creation Timestamps**: User attempts to mutate `createdAt` on an existing order. (Must return PERMISSION_DENIED).
10. **Spoofed Order Amount Discount**: Attacker sends `Hearing Aid` order with `totalAmount: 1`. (Must return PERMISSION_DENIED).
11. **Altering Technician Lab Notes as Patient**: Patient attempts to modify `technicianNotes` field in `/servicing/{id}`. (Must return PERMISSION_DENIED).
12. **Blanket Query List Attack**: Attacker runs unconstrained collection query on `/orders` without specifying user filter. (Must return PERMISSION_DENIED).
