# MediCare+ Clinic Appointment Booking Website

A complete, ready-to-upload clinic appointment booking website built with clean, beginner-friendly **HTML, CSS, and JavaScript**. No complicated server setup is required—just upload the files to any hosting provider.

## Included Files
1. `index.html` — Main website structure, doctor directory, 3-step booking form, confirmation modal, patient booking lookup, and staff dashboard.
2. `style.css` — Modern, mobile-responsive styling.
3. `script.js` — All interactive logic (live time slots, double-booking prevention, WhatsApp sharing, receipt downloads, and admin controls).
4. `README.md` — Setup and customization guide.

## Key Features Included
- **In-Clinic & Video Tele-Health Modes:** Patients can choose physical visits or online video consultations.
- **Live Slot Locking:** Once a time slot is booked for a doctor on a given date, it automatically disables so double-booking cannot happen.
- **Doctor Search & Department Filter:** Patients can filter doctors by specialty or search by name.
- **Instant Receipt + WhatsApp Share + Slip Download:** Generates a unique Booking ID (`MC-XXXXXX`), lets patients download a receipt file, or send booking details directly via WhatsApp.
- **Patient "My Bookings" Portal:** Patients can view or cancel their upcoming appointments.
- **Staff / Doctor Admin Dashboard:** Protected by a PIN (default: `1234`) with live revenue/booking stats, status updates (`Completed` / `Cancelled`), and **Export to CSV** for Excel.

## How to Upload & Go Live (Free & Easy Options)
- **Netlify Drop (Fastest - 30 seconds):** Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag-and-drop the unzipped folder containing `index.html`, `style.css`, and `script.js`.
- **cPanel / Shared Hosting (Hostinger, Bluehost, GoDaddy, Namecheap):** Open **File Manager** -> `public_html` -> Upload `index.html`, `style.css`, and `script.js` directly into `public_html`.
- **GitHub Pages / Vercel:** Upload the folder to a GitHub repository and enable GitHub Pages.

## How to Customize
- **Edit Doctors, Fees & Time Slots:** Open `script.js` and edit the `DOCTORS` list at the top of the file.
- **Change Staff Dashboard PIN:** Open `script.js` and change `const STAFF_PIN = "1234";` to your preferred PIN.
- **Change Clinic Name / Address / Helpline:** Open `index.html` and update the text in the top bar, navbar, and footer.
