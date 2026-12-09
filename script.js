
let kelas = JSON.parse(localStorage.getItem("kelas")) || [];
let tugas = JSON.parse(localStorage.getItem("tugas")) || [];
let pengumuman = JSON.parse(localStorage.getItem("pengumuman")) || [];

function simpan() {
    localStorage.setItem("kelas", JSON.stringify(kelas));
    localStorage.setItem("tugas", JSON.stringify(tugas));
    localStorage.setItem("pengumuman", JSON.stringify(pengumuman));
}

function showPage(id, tombol) {
    document.querySelectorAll(".page").forEach(p =>
        p.classList.add("hidden")
    );

    document.getElementById(id).classList.remove("hidden");
    document.getElementById("judul").textContent =
        id.charAt(0).toUpperCase() + id.slice(1);

    document.querySelectorAll("nav button").forEach(b =>
        b.classList.remove("active")
    );

    if (tombol) tombol.classList.add("active");

    render();
}

function tambahKelas() {
    let nama = prompt("Nama mata kuliah:");
    if (!nama || !nama.trim()) return;

    let dosen = prompt("Nama dosen:");
    if (!dosen || !dosen.trim()) return;

    let deskripsi = prompt("Deskripsi kelas:");

    kelas.push({
        id: Date.now(),
        nama: nama.trim(),
        dosen: dosen.trim(),
        deskripsi: deskripsi || "",
        kode: "KL" + Math.random().toString(36).substring(2,7).toUpperCase()
    });

    simpan();
    render();
}

function tambahTugas() {
    if (kelas.length === 0) {
        alert("Buat kelas terlebih dahulu!");
        return;
    }

    let nama = prompt("Judul tugas:");
    if (!nama || !nama.trim()) return;

    let pilihan = prompt(
        "Pilih nomor kelas:\n" +
        kelas.map((k,i) => `${i+1}. ${k.nama}`).join("\n")
    );

    let index = Number(pilihan)-1;
    if (!Number.isInteger(index) || !kelas[index]) {
        alert("Nomor kelas tidak valid.");
        return;
    }

    let deadline = prompt("Deadline (YYYY-MM-DD):");

    if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
        Number.isNaN(Date.parse(deadline))) {
        alert("Format deadline salah.");
        return;
    }

    let deskripsi = prompt("Deskripsi tugas:");

    tugas.push({
        id: Date.now(),
        nama: nama.trim(),
        kelasId: kelas[index].id,
        deadline,
        deskripsi: deskripsi || "",
        selesai: false
    });

    simpan();
    render();
}

function kumpulkanTugas(id) {
    let t = tugas.find(t => t.id === id);

    if (!t || t.selesai) return;

    if (confirm("Apakah tugas sudah selesai dikerjakan?")) {
        t.selesai = true;
        simpan();
        render();
    }
}

function tambahPengumuman() {
    let judul = prompt("Judul pengumuman:");
    if (!judul || !judul.trim()) return;

    let isi = prompt("Isi pengumuman:");
    if (!isi || !isi.trim()) return;

    pengumuman.unshift({
        id: Date.now(),
        judul: judul.trim(),
        isi: isi.trim(),
        tanggal: new Date().toLocaleDateString("id-ID")
    });

    simpan();
    render();
}

function hapusData(jenis, id) {
    if (!confirm("Yakin ingin menghapus data?")) return;

    if (jenis === "kelas") {
        kelas = kelas.filter(k => k.id !== id);
        tugas = tugas.filter(t => t.kelasId !== id);
    }

    if (jenis === "tugas") {
        tugas = tugas.filter(t => t.id !== id);
    }

    if (jenis === "pengumuman") {
        pengumuman = pengumuman.filter(p => p.id !== id);
    }

    simpan();
    render();
}

function escapeHTML(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function salinKode(kode) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(kode)
        .then(() => alert("Kode berhasil disalin: " + kode))
        .catch(() => alert("Kode kelas: " + kode));
    } else {
        alert("Kode kelas: " + kode);
    }
}

function render() {
    document.getElementById("totalKelas").textContent = kelas.length;
    document.getElementById("totalTugas").textContent = tugas.length;
    document.getElementById("totalSelesai").textContent =
        tugas.filter(t => t.selesai).length;

    document.getElementById("daftarKelas").innerHTML =
        kelas.length ? kelas.map(k => `
        <div class="class-card">
            <div class="banner">
                <h3>${escapeHTML(k.nama)}</h3>
                <p>${escapeHTML(k.dosen)}</p>
            </div>
            <p>${escapeHTML(k.deskripsi)}</p>
            <p><b>Kode:</b> ${escapeHTML(k.kode)}</p>
            <button onclick="salinKode('${k.kode}')">Salin Kode</button>
            <button class="danger"
                onclick="hapusData('kelas',${k.id})">Hapus</button>
        </div>
        `).join("") : "<p>Belum ada kelas.</p>";

    document.getElementById("daftarTugas").innerHTML =
        tugas.length ? tugas.map(t => {
            let k = kelas.find(x => x.id === t.kelasId);
            return `
            <div class="task-card">
                <h3>${escapeHTML(t.nama)}</h3>
                <p>Kelas: ${escapeHTML(k ? k.nama : "-")}</p>
                <p>Deadline: ${escapeHTML(t.deadline)}</p>
                <p>${escapeHTML(t.deskripsi)}</p>
                <p>Status: ${t.selesai ? "Sudah Dikumpulkan" : "Belum Dikumpulkan"}</p>
                <button onclick="kumpulkanTugas(${t.id})">
                    ${t.selesai ? "Selesai" : "Kumpulkan"}
                </button>
                <button class="danger"
                    onclick="hapusData('tugas',${t.id})">Hapus</button>
            </div>`;
        }).join("") : "<p>Belum ada tugas.</p>";

    document.getElementById("daftarPengumuman").innerHTML =
        pengumuman.length ? pengumuman.map(p => `
        <div class="announcement-card">
            <h3>${escapeHTML(p.judul)}</h3>
            <p>${escapeHTML(p.isi)}</p>
            <small>${escapeHTML(p.tanggal)}</small><br><br>
            <button class="danger"
                onclick="hapusData('pengumuman',${p.id})">Hapus</button>
        </div>
        `).join("") : "<p>Belum ada pengumuman.</p>";

    let aktivitas = [
        ...kelas.map(k => "Kelas: " + k.nama),
        ...tugas.map(t => "Tugas: " + t.nama),
        ...pengumuman.map(p => "Pengumuman: " + p.judul)
    ].slice(-5);

    document.getElementById("aktivitas").innerHTML =
        aktivitas.length
        ? aktivitas.map(a => `<p>• ${escapeHTML(a)}</p>`).join("")
        : "Belum ada aktivitas.";
}

render();
