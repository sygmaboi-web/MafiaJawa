// ====== UTIL ======
const rp = n =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
    .format(n)
    .replace(",00", "");

// tahun footer
document.getElementById("year").textContent = new Date().getFullYear();

// ====== GALERI: auto-load banyak ekstensi ======
const tryExts = ["jpg", "png", "webp", "jpeg"];
async function attachSmartImages() {
  const imgs = document.querySelectorAll("img[data-try]");
  for (const img of imgs) {
    const base = img.getAttribute("data-try");
    let found = false;
    for (const ext of tryExts) {
      const url = `${base}.${ext}`;
      try {
        const res = await fetch(url, { method: "HEAD" });
        if (res.ok) {
          img.src = url;
          found = true;
          break;
        }
      } catch (_) {}
    }
    if (!found) {
      const label = base.split("/").pop();
      const placeholder = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
           <defs>
             <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
               <stop offset='0%' stop-color='#ff4d6d'/>
               <stop offset='100%' stop-color='#00d1ff'/>
             </linearGradient>
           </defs>
           <rect width='100%' height='100%' fill='url(#g)'/>
           <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
                 fill='white' font-size='24' font-family='Poppins'>${label}</text>
         </svg>`
      );
      img.src = `data:image/svg+xml;charset=UTF-8,${placeholder}`;
    }
  }
}
attachSmartImages();

// ====== CONFETTI MINI ======
function confetti() {
  const host = document.querySelector(".confetti");
  const colors = ["#ff4d6d", "#ffd166", "#00d1ff", "#6ef3a5", "#b388ff"];
  for (let i = 0; i < 60; i++) {
    const d = document.createElement("div");
    d.className = "dot";
    d.style.left = Math.random() * 100 + "vw";
    d.style.top = "-10px";
    d.style.background = colors[Math.floor(Math.random() * colors.length)];
    d.style.transform = `rotate(${Math.random() * 360}deg)`;
    host.appendChild(d);
    const dur = 4 + Math.random() * 3;
    d.animate(
      [
        { transform: d.style.transform + " translateY(0)", opacity: 1 },
        {
          transform: d.style.transform + " translateY(120vh) rotate(180deg)",
          opacity: 0.2,
        },
      ],
      { duration: dur * 1000, easing: "cubic-bezier(.2,.8,.2,1)" }
    ).finished.then(() => d.remove());
  }
}

// ====== GATE (PASSWORD) ======
const gate = document.getElementById("gate");
const posApp = document.getElementById("posApp");
const btnLogin = document.getElementById("btnLogin");
btnLogin?.addEventListener("click", () => {
  const pw = document.getElementById("pw").value.trim();
  if (pw === "KELOMPOK1KEREN") {
    gate.style.display = "none";
    posApp.classList.add("active");
    confetti();
  } else {
    alert("Password salah. Coba lagi.");
  }
});

// ====== POS STATE ======
const cart = [];
const salesKey = "mafiaJawaSalesV1";

function renderCart() {
  const tbody = document.querySelector("#cartTable tbody");
  tbody.innerHTML = "";
  let total = 0;
  cart.forEach((row, idx) => {
    const sub = row.price * row.qty;
    total += sub;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.name}</td>
      <td><input type="number" min="1" value="${row.qty}" data-idx="${idx}" class="qtyInput" style="width:70px"></td>
      <td>${rp(row.price)}</td>
      <td>${rp(sub)}</td>
      <td><button class="btn alt del" data-idx="${idx}">✕</button></td>`;
    tbody.appendChild(tr);
  });
  document.getElementById("grand").textContent = rp(total);
}

function addItem(item) {
  const found = cart.find((r) => r.name === item.name && r.price === item.price);
  if (found) found.qty++;
  else cart.push({ ...item, qty: 1 });
  renderCart();
}

function clearCart() {
  cart.length = 0;
  renderCart();
}

function saveSale() {
  if (cart.length === 0) {
    alert("Keranjang kosong");
    return;
  }
  const total = cart.reduce((a, b) => a + b.price * b.qty, 0);
  const itemsStr = cart.map((r) => `${r.name} x${r.qty}`).join(" | ");
  const row = {
    time: new Date().toLocaleString("id-ID"),
    items: itemsStr,
    qty: cart.reduce((a, b) => a + b.qty, 0),
    total,
  };
  const data = JSON.parse(localStorage.getItem(salesKey) || "[]");
  data.push(row);
  localStorage.setItem(salesKey, JSON.stringify(data));
  loadSales();
  confetti();
  alert("Tersimpan! Total: " + rp(total));
  clearCart();
}

function loadSales() {
  const data = JSON.parse(localStorage.getItem(salesKey) || "[]");
  const tbody = document.querySelector("#salesTable tbody");
  tbody.innerHTML = "";
  data.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.time}</td><td>${r.items}</td><td>${r.qty}</td><td>${rp(r.total)}</td>`;
    tbody.appendChild(tr);
  });
}

function exportCSV() {
  const data = JSON.parse(localStorage.getItem(salesKey) || "[]");
  if (!data.length) {
    alert("Belum ada data.");
    return;
  }
  const header = ["Waktu", "Item", "Qty", "Total"];
  const rows = data.map((r) => [r.time, r.items, r.qty, r.total]);
  const csv =
    [header, ...rows].map((row) =>
      row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
    ).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `penjualan_mafiajawa_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function printStruk() {
  if (cart.length === 0) {
    alert("Keranjang kosong");
    return;
  }
  const total = cart.reduce((a, b) => a + b.price * b.qty, 0);
  const items = cart.map((r) => `<tr><td>${r.name}</td><td>${r.qty}</td><td>${rp(r.price)}</td><td>${rp(r.price*r.qty)}</td></tr>`).join("");
  const win = window.open("", "_blank");
  win.document.write(`
    <html><head><title>Struk - Mafia Jawa</title>
      <meta charset="utf-8">
      <style>
        body{font-family:Arial,sans-serif;padding:16px}
        h3{margin:0 0 8px}
        table{width:100%;border-collapse:collapse;margin-top:8px}
        th,td{border:1px solid #ccc;padding:6px;text-align:left}
        tfoot td{font-weight:bold}
      </style>
    </head><body>
      <h3>Mafia Jawa • NineFoosion</h3>
      <div>${new Date().toLocaleString("id-ID")}</div>
      <table>
        <thead><tr><th>Item</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr></thead>
        <tbody>${items}</tbody>
        <tfoot><tr><td colspan="3">Total</td><td>${rp(total)}</td></tr></tfoot>
      </table>
      <p>Terima kasih! :)</p>
      <script>window.print();<\/script>
    </body></html>
  `);
  win.document.close();
}

// ====== EVENT BINDINGS ======
document.querySelectorAll("[data-item]").forEach((b) =>
  b.addEventListener("click", () => addItem(JSON.parse(b.dataset.item)))
);

document.getElementById("addCustom")?.addEventListener("click", () => {
  const name = document.getElementById("customName").value.trim();
  const price = Number(document.getElementById("customPrice").value);
  if (!name || !price) {
    alert("Nama dan harga wajib diisi.");
    return;
  }
  addItem({ name, price });
  document.getElementById("customName").value = "";
  document.getElementById("customPrice").value = "";
});

document.getElementById("cartTable")?.addEventListener("input", (e) => {
  if (e.target.classList.contains("qtyInput")) {
    const idx = Number(e.target.dataset.idx);
    const val = Math.max(1, Number(e.target.value || 1));
    cart[idx].qty = val;
    renderCart();
  }
});

document.getElementById("cartTable")?.addEventListener("click", (e) => {
  if (e.target.classList.contains("del")) {
    const idx = Number(e.target.dataset.idx);
    cart.splice(idx, 1);
    renderCart();
  }
});

document.getElementById("clearCart")?.addEventListener("click", clearCart);
document.getElementById("payBtn")?.addEventListener("click", saveSale);
document.getElementById("printStruk")?.addEventListener("click", printStruk);
document.getElementById("clearSales")?.addEventListener("click", () => {
  if (confirm("Hapus semua data penjualan?")) {
    localStorage.removeItem(salesKey);
    loadSales();
  }
});
document.getElementById("exportCSV")?.addEventListener("click", exportCSV);

// Muat data penjualan saat halaman dibuka (jika sudah login)
loadSales();
