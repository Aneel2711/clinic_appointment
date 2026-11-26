/* =========================================================
   MediCare+ Clinic Appointment Booking Logic
   Features:
   - Doctor directory & department filtering
   - Real-time slot availability & double-booking prevention
   - In-Clinic & Video Consultation support
   - Instant Booking Receipt + Downloadable Slip + WhatsApp Share
   - Patient "My Bookings" lookup & cancellation
   - Staff Admin Dashboard with PIN protection & CSV export
   ========================================================= */

// 1. Clinic Doctors Data (Easily customize names, fees, and schedules here)
const DOCTORS = [
    {
        id: "doc-1",
        name: "Dr. Ayesha Khan",
        department: "General Medicine",
        qualification: "MD, Internal Medicine",
        experience: "12 Years Exp.",
        fee: 50,
        rating: "4.9",
        initials: "AK",
        slots: ["09:00 AM", "09:30 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:30 PM", "05:00 PM"]
    },
    {
        id: "doc-2",
        name: "Dr. Marcus Vance",
        department: "Cardiology",
        qualification: "MD, FACC (Cardiologist)",
        experience: "16 Years Exp.",
        fee: 95,
        rating: "5.0",
        initials: "MV",
        slots: ["10:00 AM", "11:00 AM", "12:00 PM", "03:00 PM", "04:30 PM"]
    },
    {
        id: "doc-3",
        name: "Dr. Elena Rostova",
        department: "Dermatology",
        qualification: "MD, Clinical Dermatology",
        experience: "9 Years Exp.",
        fee: 75,
        rating: "4.8",
        initials: "ER",
        slots: ["09:30 AM", "10:30 AM", "01:00 PM", "02:30 PM", "04:00 PM", "06:00 PM"]
    },
    {
        id: "doc-4",
        name: "Dr. David Chen",
        department: "Pediatrics",
        qualification: "MD, Child Specialist",
        experience: "14 Years Exp.",
        fee: 60,
        rating: "4.9",
        initials: "DC",
        slots: ["09:00 AM", "10:00 AM", "11:30 AM", "02:00 PM", "04:00 PM", "05:30 PM"]
    },
    {
        id: "doc-5",
        name: "Dr. Sophia Martinez",
        department: "Dentistry",
        qualification: "DDS, Cosmetic & Dental Care",
        experience: "10 Years Exp.",
        fee: 65,
        rating: "4.9",
        initials: "SM",
        slots: ["10:00 AM", "11:30 AM", "01:30 PM", "03:00 PM", "05:00 PM"]
    },
    {
        id: "doc-6",
        name: "Dr. Omar Farooq",
        department: "General Medicine",
        qualification: "MBBS, Family Physician",
        experience: "8 Years Exp.",
        fee: 45,
        rating: "4.8",
        initials: "OF",
        slots: ["08:30 AM", "09:30 AM", "11:00 AM", "01:00 PM", "04:00 PM", "07:00 PM"]
    }
];

// Staff Dashboard PIN (Change this before going live)
const STAFF_PIN = "1234";

// Storage Key for Appointments
const STORAGE_KEY = "medicare_clinic_appointments_v1";

// State
let appointments = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let latestBooking = null;

// Initialize App on Page Load
document.addEventListener("DOMContentLoaded", () => {
    lucide.createIcons();
    setupDateConstraints();
    renderDoctorsGrid("All", "");
    populateDoctorDropdown("");
    updateBookingBadge();
    setupEventListeners();
});

// Prevent selecting past dates
function setupDateConstraints() {
    const dateInput = document.getElementById("appointmentDate");
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;
}

// Setup Event Listeners
function setupEventListeners() {
    // Mobile Menu Toggle
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
        document.getElementById("navLinks").classList.toggle("open");
    });

    // Doctor Search & Filter Pills
    document.getElementById("doctorSearchInput").addEventListener("input", (e) => {
        const activeDept = document.querySelector(".filter-pill.active").dataset.dept;
        renderDoctorsGrid(activeDept, e.target.value);
    });

    document.querySelectorAll(".filter-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const searchVal = document.getElementById("doctorSearchInput").value;
            renderDoctorsGrid(btn.dataset.dept, searchVal);
        });
    });

    // Booking Form Department -> Doctor Dropdown
    document.getElementById("deptSelect").addEventListener("change", (e) => {
        populateDoctorDropdown(e.target.value);
        document.getElementById("feeDisplay").textContent = "Select a doctor to view fee";
        document.getElementById("timeSlotsGrid").innerHTML = `<p class="text-muted">Please select a doctor to view live time slots.</p>`;
    });

    // Booking Form Doctor or Date Change -> Update Slots & Fee
    document.getElementById("doctorSelect").addEventListener("change", updateSlotsAndFee);
    document.getElementById("appointmentDate").addEventListener("change", updateSlotsAndFee);

    // Booking Form Submission
    document.getElementById("bookingForm").addEventListener("submit", handleBookingSubmit);

    // My Bookings Modal
    document.getElementById("openMyAppointmentsBtn").addEventListener("click", (e) => {
        e.preventDefault();
        renderPatientBookings("");
        openModal("myAppointmentsModal");
    });

    document.getElementById("lookupPhoneInput").addEventListener("input", (e) => {
        renderPatientBookings(e.target.value);
    });

    // Staff Admin Modal
    document.getElementById("openAdminBtn").addEventListener("click", () => {
        openModal("adminModal");
    });

    document.getElementById("adminSearchInput").addEventListener("input", renderAdminTable);
    document.getElementById("adminStatusFilter").addEventListener("change", renderAdminTable);
}

// Render Doctors Directory
function renderDoctorsGrid(deptFilter, searchQuery) {
    const grid = document.getElementById("doctorsGrid");
    const q = searchQuery.toLowerCase().trim();

    const filtered = DOCTORS.filter(doc => {
        const matchesDept = deptFilter === "All" || doc.department === deptFilter;
        const matchesQuery = doc.name.toLowerCase().includes(q) || doc.department.toLowerCase().includes(q);
        return matchesDept && matchesQuery;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<p class="text-muted">No specialists found matching your filter.</p>`;
        return;
    }

    grid.innerHTML = filtered.map(doc => `
        <div class="doctor-card">
            <div>
                <div class="doc-top">
                    <div class="doc-avatar">${doc.initials}</div>
                    <div>
                        <span class="doc-dept-tag">${doc.department}</span>
                        <h3>${doc.name}</h3>
                        <small class="text-muted">${doc.qualification}</small>
                    </div>
                </div>
                <div class="doc-meta">
                    <span><i data-lucide="award" class="icon-xs"></i> ${doc.experience} &bull; ⭐ ${doc.rating}</span>
                    <span><i data-lucide="clock" class="icon-xs"></i> ${doc.slots.length} daily time slots</span>
                </div>
            </div>
            <div class="doc-footer">
                <span class="doc-fee">$${doc.fee} <small class="text-muted">/ visit</small></span>
                <button class="btn btn-primary btn-sm" onclick="selectDoctorForBooking('${doc.id}')">
                    Book Slot
                </button>
            </div>
        </div>
    `).join("");

    lucide.createIcons();
}

// Quick Select Department from Hero Card
function quickSelectDept(dept) {
    document.getElementById("deptSelect").value = dept;
    populateDoctorDropdown(dept);
    document.getElementById("book").scrollIntoView({ behavior: "smooth" });
}

// Pre-fill Booking Form when clicking "Book Slot" on a Doctor Card
function selectDoctorForBooking(doctorId) {
    const doc = DOCTORS.find(d => d.id === doctorId);
    if (!doc) return;

    document.getElementById("deptSelect").value = doc.department;
    populateDoctorDropdown(doc.department);
    document.getElementById("doctorSelect").value = doc.id;
    updateSlotsAndFee();

    document.getElementById("book").scrollIntoView({ behavior: "smooth" });
}

// Populate Doctor Select Dropdown
function populateDoctorDropdown(dept) {
    const select = document.getElementById("doctorSelect");
    const list = dept ? DOCTORS.filter(d => d.department === dept) : DOCTORS;

    select.innerHTML = `<option value="">-- Choose Doctor --</option>` +
        list.map(d => `<option value="${d.id}">${d.name} (${d.department} - $${d.fee})</option>`).join("");
}

// Update Live Time Slots & Fee Display
function updateSlotsAndFee() {
    const docId = document.getElementById("doctorSelect").value;
    const dateVal = document.getElementById("appointmentDate").value;
    const slotsGrid = document.getElementById("timeSlotsGrid");
    const feeDisplay = document.getElementById("feeDisplay");
    const hiddenSlotInput = document.getElementById("selectedTimeSlot");

    hiddenSlotInput.value = "";

    const doc = DOCTORS.find(d => d.id === docId);
    if (!doc) {
        feeDisplay.textContent = "Select a doctor to view fee";
        slotsGrid.innerHTML = `<p class="text-muted">Please select a doctor to view live time slots.</p>`;
        return;
    }

    feeDisplay.textContent = `$${doc.fee}.00 (Payable at Clinic / Online)`;

    // Find already booked slots for this doctor on this date
    const bookedSlots = appointments
        .filter(app => app.doctorId === docId && app.date === dateVal && app.status !== "Cancelled")
        .map(app => app.timeSlot);

    slotsGrid.innerHTML = doc.slots.map(slot => {
        const isBooked = bookedSlots.includes(slot);
        return `
            <button type="button"
                    class="slot-btn"
                    ${isBooked ? "disabled title='Already Booked'" : ""}
                    onclick="chooseTimeSlot(this, '${slot}')">
                ${slot}
            </button>
        `;
    }).join("");
}

// Handle Slot Click
function chooseTimeSlot(btnElement, slotText) {
    document.querySelectorAll(".slot-btn").forEach(b => b.classList.remove("selected"));
    btnElement.classList.add("selected");
    document.getElementById("selectedTimeSlot").value = slotText;
}

// Handle Appointment Form Submission
function handleBookingSubmit(e) {
    e.preventDefault();

    const docId = document.getElementById("doctorSelect").value;
    const doc = DOCTORS.find(d => d.id === docId);
    const timeSlot = document.getElementById("selectedTimeSlot").value;

    if (!doc) {
        alert("Please select a doctor.");
        return;
    }
    if (!timeSlot) {
        alert("Please click on an available time slot.");
        return;
    }

    const visitMode = document.querySelector('input[name="visitMode"]:checked').value;
    const bookingId = "MC-" + Math.floor(100000 + Math.random() * 900000);

    const newAppointment = {
        id: bookingId,
        doctorId: doc.id,
        doctorName: doc.name,
        department: doc.department,
        fee: doc.fee,
        visitMode: visitMode,
        date: document.getElementById("appointmentDate").value,
        timeSlot: timeSlot,
        patientName: document.getElementById("patientName").value.trim(),
        patientPhone: document.getElementById("patientPhone").value.trim(),
        patientEmail: document.getElementById("patientEmail").value.trim(),
        patientAge: document.getElementById("patientAge").value.trim(),
        symptoms: document.getElementById("symptoms").value.trim() || "General Consultation",
        status: "Confirmed",
        createdAt: new Date().toLocaleString()
    };

    appointments.unshift(newAppointment);
    saveAppointments();
    latestBooking = newAppointment;

    // Show Confirmation Modal
    showConfirmationReceipt(newAppointment);

    // Reset form & refresh slots so newly booked slot is locked
    document.getElementById("bookingForm").reset();
    setupDateConstraints();
    updateSlotsAndFee();
}

// Display Receipt Details in Modal
function showConfirmationReceipt(app) {
    const receiptBox = document.getElementById("receiptDetails");
    receiptBox.innerHTML = `
        <div class="receipt-row"><span>Booking Reference:</span> <strong>${app.id}</strong></div>
        <div class="receipt-row"><span>Patient Name:</span> <strong>${app.patientName}</strong></div>
        <div class="receipt-row"><span>Doctor:</span> <strong>${app.doctorName} (${app.department})</strong></div>
        <div class="receipt-row"><span>Visit Mode:</span> <strong>${app.visitMode}</strong></div>
        <div class="receipt-row"><span>Date &amp; Time:</span> <strong>${app.date} at ${app.timeSlot}</strong></div>
        <div class="receipt-row"><span>Consultation Fee:</span> <strong>$${app.fee}.00</strong></div>
    `;

    // Configure WhatsApp Share Button
    const whatsappBtn = document.getElementById("whatsappShareBtn");
    const msg = encodeURIComponent(
        `Hello! My MediCare+ Clinic Appointment is confirmed.\n` +
        `Ref ID: ${app.id}\n` +
        `Doctor: ${app.doctorName} (${app.department})\n` +
        `Date: ${app.date} at ${app.timeSlot}\n` +
        `Mode: ${app.visitMode}`
    );
    whatsappBtn.onclick = () => window.open(`https://wa.me/?text=${msg}`, "_blank");

    openModal("confirmationModal");
}

// Download Printable/Text Slip
function downloadReceipt() {
    if (!latestBooking) return;
    const b = latestBooking;
    const content = `========================================
       MEDICARE+ CLINIC RECEIPT
========================================
Booking ID   : ${b.id}
Status       : ${b.status}
Patient Name : ${b.patientName} (${b.patientAge})
Phone        : ${b.patientPhone}
Doctor       : ${b.doctorName}
Department   : ${b.department}
Visit Type   : ${b.visitMode}
Date & Time  : ${b.date} | ${b.timeSlot}
Fee          : $${b.fee}.00
Notes        : ${b.symptoms}
========================================
Please arrive 10 minutes prior to your slot.`;

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${b.id}_Appointment_Slip.txt`;
    link.click();
}

// Render Patient "My Bookings" List
function renderPatientBookings(filterText) {
    const container = document.getElementById("patientBookingsList");
    const q = filterText.toLowerCase().trim();

    const list = appointments.filter(app =>
        app.patientPhone.toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q) ||
        app.patientName.toLowerCase().includes(q)
    );

    if (list.length === 0) {
        container.innerHTML = `<p class="text-muted">No appointments found. Book a slot to see it here!</p>`;
        return;
    }

    container.innerHTML = list.map(app => `
        <div class="booking-item-card">
            <div>
                <span class="status-pill status-${app.status}">${app.status}</span>
                <strong> &nbsp;${app.id} &bull; ${app.doctorName}</strong>
                <div class="text-muted" style="font-size:0.88rem; margin-top:4px;">
                    ${app.department} (${app.visitMode}) &bull; <strong>${app.date} at ${app.timeSlot}</strong>
                </div>
                <div class="text-muted" style="font-size:0.84rem;">Patient: ${app.patientName} (${app.patientPhone})</div>
            </div>
            <div>
                ${app.status === "Confirmed"
                    ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking('${app.id}')">Cancel Slot</button>`
                    : ""}
            </div>
        </div>
    `).join("");
}

// Cancel Booking
function cancelBooking(bookingId) {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    const target = appointments.find(a => a.id === bookingId);
    if (target) {
        target.status = "Cancelled";
        saveAppointments();
        renderPatientBookings(document.getElementById("lookupPhoneInput").value);
        renderAdminTable();
        updateSlotsAndFee();
    }
}

// Staff Admin PIN Verification
function verifyAdminPin() {
    const input = document.getElementById("adminPinInput").value;
    const errorEl = document.getElementById("pinError");

    if (input === STAFF_PIN) {
        errorEl.textContent = "";
        document.getElementById("adminLoginSection").style.display = "none";
        document.getElementById("adminDashboardContent").style.display = "block";
        renderAdminTable();
    } else {
        errorEl.textContent = "Incorrect PIN. Try 1234 for demo access.";
    }
}

// Render Staff Admin Table & Stats
function renderAdminTable() {
    const search = document.getElementById("adminSearchInput").value.toLowerCase().trim();
    const statusFilter = document.getElementById("adminStatusFilter").value;

    // Update KPI Cards
    document.getElementById("adminTotalCount").textContent = appointments.length;
    document.getElementById("adminConfirmedCount").textContent = appointments.filter(a => a.status === "Confirmed").length;
    document.getElementById("adminCompletedCount").textContent = appointments.filter(a => a.status === "Completed").length;

    const revenue = appointments
        .filter(a => a.status !== "Cancelled")
        .reduce((sum, a) => sum + Number(a.fee || 0), 0);
    document.getElementById("adminRevenueCount").textContent = "$" + revenue;

    const filtered = appointments.filter(a => {
        const matchesStatus = statusFilter === "All" || a.status === statusFilter;
        const matchesSearch =
            a.patientName.toLowerCase().includes(search) ||
            a.doctorName.toLowerCase().includes(search) ||
            a.id.toLowerCase().includes(search);
        return matchesStatus && matchesSearch;
    });

    const tbody = document.getElementById("adminBookingsTableBody");
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-muted">No matching appointments found.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(app => `
        <tr>
            <td><strong>${app.id}</strong></td>
            <td>${app.date}<br><small class="text-muted">${app.timeSlot}</small></td>
            <td>${app.patientName}<br><small class="text-muted">${app.patientPhone}</small></td>
            <td>${app.doctorName}<br><small class="text-muted">${app.visitMode}</small></td>
            <td><span class="status-pill status-${app.status}">${app.status}</span></td>
            <td>
                ${app.status === "Confirmed" ? `
                    <button class="btn btn-success btn-sm" onclick="updateAppointmentStatus('${app.id}', 'Completed')">Complete</button>
                    <button class="btn btn-danger btn-sm" onclick="updateAppointmentStatus('${app.id}', 'Cancelled')">Cancel</button>
                ` : `<span class="text-muted">—</span>`}
            </td>
        </tr>
    `).join("");
}

// Update Appointment Status from Admin Panel
function updateAppointmentStatus(id, newStatus) {
    const app = appointments.find(a => a.id === id);
    if (app) {
        app.status = newStatus;
        saveAppointments();
        renderAdminTable();
        updateSlotsAndFee();
    }
}

// Export Clinic Appointments to CSV for Excel/Records
function exportAppointmentsCSV() {
    if (appointments.length === 0) {
        alert("No appointments available to export.");
        return;
    }

    const headers = ["Booking ID", "Date", "Time Slot", "Patient Name", "Phone", "Email", "Doctor", "Department", "Mode", "Fee", "Status"];
    const rows = appointments.map(a => [
        a.id, a.date, a.timeSlot, `"${a.patientName}"`, `"${a.patientPhone}"`,
        a.patientEmail, `"${a.doctorName}"`, a.department, a.visitMode, a.fee, a.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," +
        [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "clinic_appointments_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Save to LocalStorage & Update Header Badge
function saveAppointments() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    updateBookingBadge();
}

function updateBookingBadge() {
    const activeCount = appointments.filter(a => a.status === "Confirmed").length;
    document.getElementById("bookingCountBadge").textContent = activeCount;
}

// Modal Open/Close Helpers
function openModal(modalId) {
    document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("active");
}
