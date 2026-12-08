const HOTEL_PRICES = {
  "kayon-bali": { name: "The Kayon Resort Ubud, Bali", rate: 2400000 },
  "khas-parapat": { name: "KHAS Parapat Hotel, Danau Toba", rate: 650000 },
  "katamaran-lombok": { name: "Katamaran Hotel dan Resort, Lombok", rate: 1650000 },
  "rinjani-lodge": { name: "Rinjani Lodge Senaru, Rinjani", rate: 1100000 },
  "swissbel-timika": { name: "Swiss-Belinn Timika, Gerbang Jayawijaya", rate: 980000 }
};

const TOUR_PACKAGES = {
  "tanpa-paket": { name: "Tanpa Paket Tambahan", ratePerGuest: 0 },
  "paket-bali": { name: "Tur Budaya Tanah Lot dan Tari Kecak Bali", ratePerGuest: 450000 },
  "paket-toba": { name: "Jelajah Pulau Samosir dan Bukit Holbung Toba", ratePerGuest: 350000 },
  "paket-rinjani": { name: "Pendakian Gunung Rinjani dan Segara Anak 3H2M", ratePerGuest: 1850000 },
  "paket-jayawijaya": { name: "Ekspedisi Pendampingan Pegunungan Jayawijaya", ratePerGuest: 8500000 },
  "paket-lombok": { name: "Wisata Mandalika, Desa Sade, dan Gili Trawangan", ratePerGuest: 550000 }
};

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

// Hitung estimasi biaya kamar dan paket wisata secara langsung saat input berubah.
function hitungEstimasiTransaksi() {
  const hotelKey = document.getElementById("pilihan-hotel").value;
  const packageKey = document.getElementById("paket-wisata").value;
  const nights = Math.max(1, Number.parseInt(document.getElementById("jumlah-malam").value, 10) || 1);
  const guests = Math.max(1, Number.parseInt(document.getElementById("jumlah-tamu").value, 10) || 1);

  const hotel = HOTEL_PRICES[hotelKey] || HOTEL_PRICES["kayon-bali"];
  const tour = TOUR_PACKAGES[packageKey] || TOUR_PACKAGES["tanpa-paket"];

  const roomCost = hotel.rate * nights;
  const tourCost = tour.ratePerGuest * guests;
  const totalCost = roomCost + tourCost;

  document.getElementById("summary-hotel").textContent = hotel.name;
  document.getElementById("summary-room-cost").textContent = formatRupiah(roomCost);
  document.getElementById("summary-tour-cost").textContent = formatRupiah(tourCost);
  document.getElementById("summary-total-cost").textContent = formatRupiah(totalCost);

  return { hotel, tour, nights, guests, roomCost, tourCost, totalCost };
}

function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateBookingForm() {
  const nama = document.getElementById("nama-tamu").value.trim();
  const email = document.getElementById("email-tamu").value.trim();
  const tanggal = document.getElementById("tanggal-checkin").value;
  const malam = Number.parseInt(document.getElementById("jumlah-malam").value, 10);
  const tamu = Number.parseInt(document.getElementById("jumlah-tamu").value, 10);

  let isValid = true;

  if (nama.length < 3) {
    setFieldError("nama-tamu", "error-nama", "Masukkan nama lengkap minimal 3 karakter.");
    isValid = false;
  } else {
    setFieldError("nama-tamu", "error-nama", "");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    setFieldError("email-tamu", "error-email", "Masukkan alamat email yang valid.");
    isValid = false;
  } else {
    setFieldError("email-tamu", "error-email", "");
  }

  if (!tanggal) {
    setFieldError("tanggal-checkin", "error-tanggal", "Pilih tanggal check-in terlebih dahulu.");
    isValid = false;
  } else {
    setFieldError("tanggal-checkin", "error-tanggal", "");
  }

  if (Number.isNaN(malam) || malam < 1 || malam > 14) {
    setFieldError("jumlah-malam", "error-malam", "Lama menginap harus antara 1 sampai 14 malam.");
    isValid = false;
  } else {
    setFieldError("jumlah-malam", "error-malam", "");
  }

  if (Number.isNaN(tamu) || tamu < 1 || tamu > 10) {
    setFieldError("jumlah-tamu", "error-tamu", "Jumlah wisatawan harus antara 1 sampai 10 orang.");
    isValid = false;
  } else {
    setFieldError("jumlah-tamu", "error-tamu", "");
  }

  return isValid;
}

// Proses data transaksi dan tampilkan bukti pemesanan sementara tanpa reload halaman.
function prosesTransaksi(event) {
  event.preventDefault();
  if (!validateBookingForm()) {
    return;
  }

  const nama = document.getElementById("nama-tamu").value.trim();
  const email = document.getElementById("email-tamu").value.trim();
  const tanggal = document.getElementById("tanggal-checkin").value;
  const catatan = document.getElementById("catatan-tamu").value.trim() || "Tidak ada catatan";
  const summary = hitungEstimasiTransaksi();

  const bookingCode = "INDO-" + String(Date.now()).slice(-6);
  const receiptDetails = document.getElementById("receipt-details");
  receiptDetails.innerHTML = "";

  const rows = [
    ["Kode Booking", bookingCode],
    ["Nama Tamu", nama],
    ["Email", email],
    ["Hotel", summary.hotel.name],
    ["Check-in", tanggal],
    ["Durasi dan Tamu", `${summary.nights} malam, ${summary.guests} orang`],
    ["Paket Wisata", summary.tour.name],
    ["Catatan", catatan],
    ["Total Estimasi", formatRupiah(summary.totalCost)]
  ];

  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    receiptDetails.appendChild(row);
  });

  document.getElementById("receipt-card").hidden = false;
  document.getElementById("receipt-card").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function resetTransaksi() {
  document.getElementById("booking-form").reset();
  setFieldError("nama-tamu", "error-nama", "");
  setFieldError("email-tamu", "error-email", "");
  setFieldError("tanggal-checkin", "error-tanggal", "");
  setFieldError("jumlah-malam", "error-malam", "");
  setFieldError("jumlah-tamu", "error-tamu", "");
  document.getElementById("receipt-card").hidden = true;
  hitungEstimasiTransaksi();
}

function initNavigation() {
  const toggleBtn = document.querySelector(".menu-toggle");
  const nav = document.getElementById("navigasi-utama");
  if (!toggleBtn || !nav) return;

  function closeMenu() {
    nav.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

function initFilters() {
  const cultureButtons = document.querySelectorAll("[data-culture-filter]");
  const cultureCards = document.querySelectorAll("[data-culture]");
  const cultureEmpty = document.getElementById("culture-empty");

  cultureButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-culture-filter");
      cultureButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      let visibleCount = 0;
      cultureCards.forEach((card) => {
        const show = target === "semua" || card.getAttribute("data-culture") === target;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });
      cultureEmpty.hidden = visibleCount > 0;
    });
  });

  const hotelButtons = document.querySelectorAll("[data-hotel-filter]");
  const hotelCards = document.querySelectorAll(".hotel-card");

  hotelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const area = btn.getAttribute("data-hotel-filter");
      hotelButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      hotelCards.forEach((card) => {
        card.hidden = area !== "semua" && card.getAttribute("data-area") !== area;
      });
    });
  });

  document.querySelectorAll(".select-hotel-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hotelId = btn.getAttribute("data-hotel-id");
      const selectEl = document.getElementById("pilihan-hotel");
      if (hotelId && selectEl) {
        selectEl.value = hotelId;
        hitungEstimasiTransaksi();
        document.getElementById("transaksi").scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const checkinInput = document.getElementById("tanggal-checkin");
  if (checkinInput) {
    const today = new Date().toISOString().split("T")[0];
    checkinInput.min = today;
    checkinInput.value = today;
  }

  initNavigation();
  initFilters();
  hitungEstimasiTransaksi();

  ["pilihan-hotel", "paket-wisata", "jumlah-malam", "jumlah-tamu"].forEach((id) => {
    document.getElementById(id).addEventListener("input", hitungEstimasiTransaksi);
    document.getElementById(id).addEventListener("change", hitungEstimasiTransaksi);
  });

  document.getElementById("booking-form").addEventListener("submit", prosesTransaksi);
  document.getElementById("reset-booking").addEventListener("click", resetTransaksi);
  document.getElementById("new-booking-btn").addEventListener("click", resetTransaksi);
});
