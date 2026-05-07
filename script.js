// ============================================
// KONFIGURASI SUPABASE
// ============================================
const SUPABASE_URL = 'https://fvchqwfoufrsohmkwmbq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2Y2hxd2ZvdWZyc29obWt3bWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwNDM4MjgsImV4cCI6MjA5MzYxOTgyOH0.Q9dy8p2rD6wnFx3G6HMZZzYBVYFX8rg5Bufc5EBNuiU';

const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Prefer': 'return=representation'
};

let allData = [];
let loggedInUser = null;

// ============================================
// NAVIGASI
// ============================================
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    if (pageId === 'page-data') loadData();
    window.scrollTo(0, 0);
}

// ============================================
// TOAST & LOADING
// ============================================
function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = `toast ${type}`;
    t.style.display = 'block';
    setTimeout(() => t.style.display = 'none', 3500);
}

function showLoading(show) {
    document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
}

// ============================================
// GENERATE USERNAME & PASSWORD
// ============================================
function generateUsername(nama) {
    const clean = nama.toLowerCase().replace(/[^a-z0-9]/g, '');
    const short = clean.substring(0, 8);
    const rand = Math.floor(100 + Math.random() * 900);
    return short + rand;
}

function generatePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let pass = '';
    for (let i = 0; i < 8; i++) {
        pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
}

// ============================================
// SUBMIT PENDAFTARAN
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formPendaftaran');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            if (!confirm('Apakah data sudah benar?')) return;
            showLoading(true);

            try {
                const namaLengkap = document.getElementById('nama_lengkap').value.trim();
                if (!namaLengkap) {
                    showToast('Nama lengkap wajib diisi!', 'error');
                    showLoading(false);
                    return;
                }

                const username = generateUsername(namaLengkap);
                const password = generatePassword();

                const formData = {
                    username: username,
                    password: password,
                    nama_lengkap: namaLengkap,
                    nama_panggilan: document.getElementById('nama_panggilan').value.trim(),
                    jenis_kelamin: document.getElementById('jenis_kelamin').value,
                    tempat_lahir: document.getElementById('tempat_lahir').value.trim(),
                    tanggal_lahir: document.getElementById('tanggal_lahir').value || null,
                    anak_ke: document.getElementById('anak_ke').value.trim(),
                    jumlah_saudara_kandung: document.getElementById('jumlah_saudara_kandung').value.trim(),
                    nama_ayah: document.getElementById('nama_ayah').value.trim(),
                    nama_ibu: document.getElementById('nama_ibu').value.trim(),
                    pekerjaan_ayah: document.getElementById('pekerjaan_ayah').value.trim(),
                    pekerjaan_ibu: document.getElementById('pekerjaan_ibu').value.trim(),
                    alamat_jalan: document.getElementById('alamat_jalan').value.trim(),
                    alamat_desa_kelurahan: document.getElementById('alamat_desa_kelurahan').value.trim(),
                    alamat_kecamatan: document.getElementById('alamat_kecamatan').value.trim(),
                    alamat_kab_provinsi: document.getElementById('alamat_kab_provinsi').value.trim(),
                    no_telp: document.getElementById('no_telp').value.trim(),
                    nama_sekolah_asal: document.getElementById('nama_sekolah_asal').value.trim(),
                    kelas: document.getElementById('kelas').value.trim(),
                    alamat_sekolah: document.getElementById('alamat_sekolah').value.trim(),
                    biaya_pendaftaran: '',
                    infaq_bulanan: '',
                    uang_makan_bln: '',
                    titip_uang_jajan_bln: ''
                };

                const response = await fetch(`${SUPABASE_URL}/rest/v1/pendaftaran`, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(formData)
                });

                if (!response.ok) {
                    const err = await response.json();
                    throw new Error(err.message || 'Gagal menyimpan');
                }

                showLoading(false);

                // Tampilkan popup username & password
                document.getElementById('showUsername').textContent = username;
                document.getElementById('showPassword').textContent = password;
                document.getElementById('popupSuccess').style.display = 'flex';

                form.reset();

            } catch (error) {
                showLoading(false);
                showToast('❌ Gagal: ' + error.message, 'error');
            }
        });
    }
});

// ============================================
// COPY CREDENTIALS
// ============================================
function copyCredentials() {
    const u = document.getElementById('showUsername').textContent;
    const p = document.getElementById('showPassword').textContent;
    const text = `Username: ${u}\nPassword: ${p}`;

    navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Username & Password berhasil disalin!', 'success');
    }).catch(() => {
        prompt('Salin teks berikut:', text);
    });
}

function closePopup() {
    document.getElementById('popupSuccess').style.display = 'none';
    showPage('page-home');
}

// ============================================
// LOGIN
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('formLogin');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            showLoading(true);

            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value.trim();

            try {
                const res = await fetch(
                    `${SUPABASE_URL}/rest/v1/pendaftaran?username=eq.${username}&password=eq.${password}&select=*`,
                    {
                        headers: {
                            'apikey': SUPABASE_ANON_KEY,
                            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                        }
                    }
                );

                if (!res.ok) throw new Error('Gagal koneksi');

                const data = await res.json();

                if (data.length === 0) {
                    showLoading(false);
                    showToast('❌ Username atau password salah!', 'error');
                    return;
                }

                loggedInUser = data[0];
                showLoading(false);
                showDashboard();

            } catch (err) {
                showLoading(false);
                showToast('❌ Error: ' + err.message, 'error');
            }
        });
    }
});

// ============================================
// DASHBOARD
// ============================================
function showDashboard() {
    const u = loggedInUser;
    document.getElementById('navUsername').textContent = u.nama_lengkap;

    const ttl = u.tempat_lahir ?
        `${u.tempat_lahir}${u.tanggal_lahir ? ', ' + formatDate(u.tanggal_lahir) : ''}` : '-';

    const profileHTML = `
        <div class="profile-item"><div class="p-label">Nama Lengkap</div><div class="p-value">${u.nama_lengkap || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Nama Panggilan</div><div class="p-value">${u.nama_panggilan || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Jenis Kelamin</div><div class="p-value">${u.jenis_kelamin || '-'}</div></div>
        <div class="profile-item"><div class="p-label">TTL</div><div class="p-value">${ttl}</div></div>
        <div class="profile-item"><div class="p-label">Anak Ke-</div><div class="p-value">${u.anak_ke || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Jumlah Saudara</div><div class="p-value">${u.jumlah_saudara_kandung || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Nama Ayah</div><div class="p-value">${u.nama_ayah || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Nama Ibu</div><div class="p-value">${u.nama_ibu || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Pekerjaan Ayah</div><div class="p-value">${u.pekerjaan_ayah || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Pekerjaan Ibu</div><div class="p-value">${u.pekerjaan_ibu || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Alamat</div><div class="p-value">${u.alamat_jalan || '-'}, ${u.alamat_desa_kelurahan || ''}, ${u.alamat_kecamatan || ''}, ${u.alamat_kab_provinsi || ''}</div></div>
        <div class="profile-item"><div class="p-label">No. Telp</div><div class="p-value">${u.no_telp || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Sekolah Asal</div><div class="p-value">${u.nama_sekolah_asal || '-'}</div></div>
        <div class="profile-item"><div class="p-label">Kelas</div><div class="p-value">${u.kelas || '-'}</div></div>
    `;

    document.getElementById('profileData').innerHTML = profileHTML;

    // Isi form biaya
    document.getElementById('edit_biaya_pendaftaran').value = u.biaya_pendaftaran || '';
    document.getElementById('edit_infaq_bulanan').value = u.infaq_bulanan || '';
    document.getElementById('edit_uang_makan_bln').value = u.uang_makan_bln || '';
    document.getElementById('edit_titip_uang_jajan_bln').value = u.titip_uang_jajan_bln || '';

    showPage('page-dashboard');
}

// ============================================
// SIMPAN BIAYA
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const biayaForm = document.getElementById('formBiaya');
    if (biayaForm) {
        biayaForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            showLoading(true);

            try {
                const updateData = {
                    biaya_pendaftaran: document.getElementById('edit_biaya_pendaftaran').value.trim(),
                    infaq_bulanan: document.getElementById('edit_infaq_bulanan').value.trim(),
                    uang_makan_bln: document.getElementById('edit_uang_makan_bln').value.trim(),
                    titip_uang_jajan_bln: document.getElementById('edit_titip_uang_jajan_bln').value.trim()
                };

                const res = await fetch(
                    `${SUPABASE_URL}/rest/v1/pendaftaran?id=eq.${loggedInUser.id}`,
                    {
                        method: 'PATCH',
                        headers: headers,
                        body: JSON.stringify(updateData)
                    }
                );

                if (!res.ok) throw new Error('Gagal update');

                const updated = await res.json();
                loggedInUser = { ...loggedInUser, ...updateData };

                showLoading(false);
                showToast('✅ Rincian biaya berhasil disimpan!', 'success');

            } catch (err) {
                showLoading(false);
                showToast('❌ Gagal: ' + err.message, 'error');
            }
        });
    }
});

// ============================================
// PRINT FORMULIR DARI DASHBOARD
// ============================================
function printFormulirDashboard() {
    const u = loggedInUser;
    if (!u) {
        showToast('❌ Login dulu', 'error');
        return;
    }
    
    const ttl = u.tempat_lahir ?
        `${u.tempat_lahir}${u.tanggal_lahir ? ', ' + formatDate(u.tanggal_lahir) : ''}` : '';

    const printHTML = `
        <tr><td class="label-cell">1.</td><td class="label-cell">Nama Lengkap</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.nama_lengkap || ''}</div></td></tr>
        <tr><td class="label-cell">2.</td><td class="label-cell">Nama Panggilan</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.nama_panggilan || ''}</div></td></tr>
        <tr><td class="label-cell">3.</td><td class="label-cell">Jenis Kelamin</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.jenis_kelamin || ''}</div></td></tr>
        <tr><td class="label-cell">4.</td><td class="label-cell">Tempat, Tanggal Lahir</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${ttl}</div></td></tr>
        <tr><td class="label-cell">5.</td><td class="label-cell">Anak Ke-</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.anak_ke || ''}</div></td></tr>
        <tr><td class="label-cell">6.</td><td class="label-cell">Jumlah Saudara Kandung</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.jumlah_saudara_kandung || ''}</div></td></tr>
        <tr><td class="label-cell">7.</td><td class="label-cell">Nama Orang Tua</td><td class="colon-cell"></td><td class="input-cell"></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">a. Ayah</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.nama_ayah || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">b. Ibu</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.nama_ibu || ''}</div></td></tr>
        <tr><td class="label-cell">8.</td><td class="label-cell">Pekerjaan Orang Tua</td><td class="colon-cell"></td><td class="input-cell"></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">a. Ayah</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.pekerjaan_ayah || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">b. Ibu</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.pekerjaan_ibu || ''}</div></td></tr>
        <tr><td class="label-cell">9.</td><td class="label-cell">Alamat Rumah</td><td class="colon-cell"></td><td class="input-cell"></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">Jalan</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.alamat_jalan || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">Desa / Kelurahan</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.alamat_desa_kelurahan || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">Kecamatan</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.alamat_kecamatan || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">Kab. / Provinsi</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.alamat_kab_provinsi || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">No. Telp</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.no_telp || ''}</div></td></tr>
        <tr><td class="label-cell">10.</td><td class="label-cell">Nama Sekolah</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.nama_sekolah_asal || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">Kelas</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.kelas || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">Alamat Sekolah</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.alamat_sekolah || ''}</div></td></tr>
        <tr><td class="label-cell">11.</td><td class="label-cell">Rincian Biaya</td><td class="colon-cell"></td><td class="input-cell"></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">a. Pendaftaran</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.biaya_pendaftaran || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">b. Infaq bulanan</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.infaq_bulanan || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">c. Uang makan /bln</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.uang_makan_bln || ''}</div></td></tr>
        <tr><td class="label-cell"></td><td class="label-cell label-sub">d. Titip uang jajan /bln</td><td class="colon-cell">:</td><td class="input-cell"><div class="print-value">${u.titip_uang_jajan_bln || ''}</div></td></tr>
    `;

    // Buat window baru khusus print
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Formulir Pendaftaran - ${u.nama_lengkap}</title>
            <style>
                @page {
                    size: A4 portrait;
                    margin: 1.2cm 1.5cm;
                }
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                body {
                    font-family: 'Times New Roman', Times, serif;
                    font-size: 10pt;
                    color: #000;
                    line-height: 1.4;
                    background: white;
                    padding: 0;
                }
                .kop-surat {
                    display: table;
                    width: 100%;
                    table-layout: fixed;
                    margin-bottom: 4px;
                }
                .kop-logo {
                    display: table-cell;
                    width: 75px;
                    vertical-align: middle;
                    text-align: left;
                }
                .kop-logo img {
                    width: 65px;
                    height: 65px;
                    object-fit: contain;
                    display: block;
                }
                .kop-text {
                    display: table-cell;
                    text-align: center;
                    vertical-align: middle;
                    padding-right: 75px;
                }
                .kop-text h1 {
                    font-size: 15pt;
                    font-weight: bold;
                    line-height: 1.2;
                    letter-spacing: 0.5px;
                }
                .kop-text h2 {
                    font-size: 12pt;
                    font-weight: bold;
                    line-height: 1.2;
                }
                .kop-alamat, .kop-kontak {
                    font-size: 9pt;
                    line-height: 1.2;
                }
                .kop-line {
                    border: none;
                    border-top: 2px solid #000;
                    border-bottom: 1px solid #000;
                    height: 3px;
                    margin: 4px 0 8px 0;
                }
                .form-title {
                    text-align: center;
                    font-size: 12pt;
                    font-weight: bold;
                    text-decoration: underline;
                    margin: 6px 0 10px 0;
                    letter-spacing: 0.5px;
                }
                table.form-table {
                    width: 100%;
                    border-collapse: collapse;
                    table-layout: fixed;
                }
                .form-table tr {
                    line-height: 1.4;
                    page-break-inside: avoid;
                }
                .form-table td {
                    vertical-align: middle;
                    padding: 1px 3px;
                    font-size: 10pt;
                }
                .form-table tr td:first-child {
                    width: 22px;
                    text-align: right;
                    padding-right: 4px;
                }
                .form-table tr td:nth-child(2) {
                    width: 175px;
                    white-space: nowrap;
                    padding-right: 4px;
                }
                .form-table tr td:nth-child(3) {
                    width: 10px;
                    text-align: center;
                }
                .form-table tr td:nth-child(4) {
                    padding-left: 4px;
                }
                .label-sub {
                    padding-left: 16px !important;
                }
                .print-value {
                    border-bottom: 1px dotted #000;
                    min-height: 16px;
                    padding: 0 4px 1px 4px;
                    font-size: 10pt;
                    display: block;
                    width: 100%;
                    line-height: 1.4;
                }
                .tanggal-section {
                    text-align: right;
                    margin: 18px 0 8px 0;
                    font-size: 10pt;
                }
                .ttd-section {
                    display: table;
                    width: 100%;
                    table-layout: fixed;
                    margin-top: 8px;
                    page-break-inside: avoid;
                }
                .ttd-left, .ttd-right, .ttd-center {
                    display: table-cell;
                    vertical-align: top;
                    padding: 4px;
                    text-align: center;
                }
                .ttd-left, .ttd-right {
                    width: 35%;
                }
                .ttd-center {
                    width: 30%;
                }
                .ttd-left p, .ttd-right p {
                    font-size: 10pt;
                    margin: 0;
                    line-height: 1.4;
                }
                .foto-box {
                    width: 95px;
                    height: 120px;
                    border: 1.5px solid #000;
                    margin: 0 auto;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    font-size: 10pt;
                }
                .foto-box p {
                    margin: 0;
                    font-size: 10pt;
                    line-height: 1.4;
                }
            </style>
        </head>
        <body>
            <div class="kop-surat">
                <div class="kop-logo">
                    <img src="https://smkmuh4-yog.sch.id/wp-content/uploads/2020/03/smkm4-new-revisi.png" alt="Logo">
                </div>
                <div class="kop-text">
                    <h1>SMK MUHAMMADIYAH 4 YOGYAKARTA</h1>
                    <h2>PENERIMAAN PESERTA DIDIK BARU</h2>
                    <p class="kop-alamat">Jl. Mondorakan No. 727, Yogyakarta</p>
                    <p class="kop-kontak">Telp/WA : (0274) - 373956</p>
                </div>
            </div>
            <hr class="kop-line">
            <h3 class="form-title">FORMULIR PENDAFTARAN</h3>
            <table class="form-table">
                ${printHTML}
            </table>
            <div class="tanggal-section">
                <p>..................., ............................ 20.....</p>
            </div>
            <div class="ttd-section">
                <div class="ttd-left">
                    <p>Orang Tua / Wali</p>
                    <br><br><br><br>
                    <p>( ........................................ )</p>
                </div>
                <div class="ttd-center">
                    <div class="foto-box">
                        <p>FOTO</p>
                        <p>3 X 4</p>
                    </div>
                </div>
                <div class="ttd-right">
                    <p>Kepala SMK Muh 4 Yogyakarta</p>
                    <br><br><br><br>
                    <p>( ........................................ )</p>
                </div>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    
    // Tunggu gambar logo selesai load, lalu print
    printWindow.onload = function() {
        setTimeout(() => {
            printWindow.print();
            // Setelah print, tutup window
            setTimeout(() => {
                printWindow.close();
            }, 500);
        }, 500);
    };
}

// ============================================
// LOGOUT
// ============================================
function logout() {
    if (!confirm('Yakin ingin logout?')) return;
    loggedInUser = null;
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    showPage('page-home');
    showToast('👋 Berhasil logout', 'success');
}

// ============================================
// LOAD DATA (ADMIN VIEW)
// ============================================
async function loadData() {
    const tbody = document.getElementById('dataBody');
    tbody.innerHTML = '<tr><td colspan="9" class="text-center">⏳ Memuat...</td></tr>';

    try {
        const res = await fetch(
            `${SUPABASE_URL}/rest/v1/pendaftaran?select=*&order=created_at.desc`,
            {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                }
            }
        );

        if (!res.ok) throw new Error('Gagal memuat');
        allData = await res.json();
        renderTable(allData);

    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center">❌ ${err.message}</td></tr>`;
    }
}

function renderTable(data) {
    const tbody = document.getElementById('dataBody');

    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">📭 Belum ada data</td></tr>';
        return;
    }

    let html = '';
    data.forEach((item, i) => {
        const ttl = item.tempat_lahir ?
            `${item.tempat_lahir}${item.tanggal_lahir ? ', ' + formatDate(item.tanggal_lahir) : ''}` : '-';

        html += `
            <tr>
                <td>${i + 1}</td>
                <td><strong>${item.nama_lengkap || '-'}</strong></td>
                <td>${item.jenis_kelamin || '-'}</td>
                <td>${ttl}</td>
                <td>${item.nama_ayah || '-'}</td>
                <td>${item.no_telp || '-'}</td>
                <td>${item.nama_sekolah_asal || '-'}</td>
                <td>${item.created_at ? formatDateTime(item.created_at) : '-'}</td>
                <td class="action-btns">
                    <button class="btn btn-danger btn-sm" onclick="deleteData(${item.id})">🗑️</button>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;
}

function searchData() {
    const kw = document.getElementById('searchInput').value.toLowerCase();
    if (!kw) { renderTable(allData); return; }
    const filtered = allData.filter(i =>
        (i.nama_lengkap && i.nama_lengkap.toLowerCase().includes(kw)) ||
        (i.no_telp && i.no_telp.includes(kw))
    );
    renderTable(filtered);
}

async function deleteData(id) {
    const item = allData.find(d => d.id === id);
    if (!confirm(`Hapus data "${item?.nama_lengkap}"?`)) return;

    try {
        await fetch(`${SUPABASE_URL}/rest/v1/pendaftaran?id=eq.${id}`, {
            method: 'DELETE',
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
        });
        showToast('✅ Data dihapus', 'success');
        loadData();
    } catch (err) {
        showToast('❌ Gagal hapus', 'error');
    }
}

// ============================================
// HELPERS
// ============================================
function formatDate(d) {
    if (!d) return '-';
    const dt = new Date(d);
    const m = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    return `${dt.getDate()} ${m[dt.getMonth()]} ${dt.getFullYear()}`;
}

function formatDateTime(d) {
    if (!d) return '-';
    const dt = new Date(d);
    return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`;
}

// ============================================
// ENABLE EDIT MODE
// ============================================
function enableEditMode() {
    const u = loggedInUser;
    
    document.getElementById('ed_nama_lengkap').value = u.nama_lengkap || '';
    document.getElementById('ed_nama_panggilan').value = u.nama_panggilan || '';
    document.getElementById('ed_jenis_kelamin').value = u.jenis_kelamin || '';
    document.getElementById('ed_tempat_lahir').value = u.tempat_lahir || '';
    document.getElementById('ed_tanggal_lahir').value = u.tanggal_lahir || '';
    document.getElementById('ed_anak_ke').value = u.anak_ke || '';
    document.getElementById('ed_jumlah_saudara_kandung').value = u.jumlah_saudara_kandung || '';
    document.getElementById('ed_nama_ayah').value = u.nama_ayah || '';
    document.getElementById('ed_nama_ibu').value = u.nama_ibu || '';
    document.getElementById('ed_pekerjaan_ayah').value = u.pekerjaan_ayah || '';
    document.getElementById('ed_pekerjaan_ibu').value = u.pekerjaan_ibu || '';
    document.getElementById('ed_alamat_jalan').value = u.alamat_jalan || '';
    document.getElementById('ed_alamat_desa_kelurahan').value = u.alamat_desa_kelurahan || '';
    document.getElementById('ed_alamat_kecamatan').value = u.alamat_kecamatan || '';
    document.getElementById('ed_alamat_kab_provinsi').value = u.alamat_kab_provinsi || '';
    document.getElementById('ed_no_telp').value = u.no_telp || '';
    document.getElementById('ed_nama_sekolah_asal').value = u.nama_sekolah_asal || '';
    document.getElementById('ed_kelas').value = u.kelas || '';
    document.getElementById('ed_alamat_sekolah').value = u.alamat_sekolah || '';
    
    document.getElementById('profileViewMode').style.display = 'none';
    document.getElementById('profileEditMode').style.display = 'block';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// CANCEL EDIT MODE
// ============================================
function cancelEditMode() {
    document.getElementById('profileEditMode').style.display = 'none';
    document.getElementById('profileViewMode').style.display = 'block';
}

// ============================================
// SUBMIT EDIT PROFILE
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const editForm = document.getElementById('formEditProfile');
    if (editForm) {
        editForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (!confirm('Yakin ingin menyimpan perubahan?')) return;
            
            showLoading(true);
            
            try {
                const namaLengkap = document.getElementById('ed_nama_lengkap').value.trim();
                if (!namaLengkap) {
                    showToast('Nama lengkap wajib diisi!', 'error');
                    showLoading(false);
                    return;
                }
                
                const updateData = {
                    nama_lengkap: namaLengkap,
                    nama_panggilan: document.getElementById('ed_nama_panggilan').value.trim(),
                    jenis_kelamin: document.getElementById('ed_jenis_kelamin').value,
                    tempat_lahir: document.getElementById('ed_tempat_lahir').value.trim(),
                    tanggal_lahir: document.getElementById('ed_tanggal_lahir').value || null,
                    anak_ke: document.getElementById('ed_anak_ke').value.trim(),
                    jumlah_saudara_kandung: document.getElementById('ed_jumlah_saudara_kandung').value.trim(),
                    nama_ayah: document.getElementById('ed_nama_ayah').value.trim(),
                    nama_ibu: document.getElementById('ed_nama_ibu').value.trim(),
                    pekerjaan_ayah: document.getElementById('ed_pekerjaan_ayah').value.trim(),
                    pekerjaan_ibu: document.getElementById('ed_pekerjaan_ibu').value.trim(),
                    alamat_jalan: document.getElementById('ed_alamat_jalan').value.trim(),
                    alamat_desa_kelurahan: document.getElementById('ed_alamat_desa_kelurahan').value.trim(),
                    alamat_kecamatan: document.getElementById('ed_alamat_kecamatan').value.trim(),
                    alamat_kab_provinsi: document.getElementById('ed_alamat_kab_provinsi').value.trim(),
                    no_telp: document.getElementById('ed_no_telp').value.trim(),
                    nama_sekolah_asal: document.getElementById('ed_nama_sekolah_asal').value.trim(),
                    kelas: document.getElementById('ed_kelas').value.trim(),
                    alamat_sekolah: document.getElementById('ed_alamat_sekolah').value.trim()
                };
                
                const res = await fetch(
                    `${SUPABASE_URL}/rest/v1/pendaftaran?id=eq.${loggedInUser.id}`,
                    {
                        method: 'PATCH',
                        headers: headers,
                        body: JSON.stringify(updateData)
                    }
                );
                
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.message || 'Gagal update');
                }
                
                loggedInUser = { ...loggedInUser, ...updateData };
                
                // Refresh tampilan profil (panggil ulang showDashboard)
                showDashboard();
                cancelEditMode();
                
                showLoading(false);
                showToast('✅ Data profil berhasil diperbarui!', 'success');
                
            } catch (err) {
                showLoading(false);
                showToast('❌ Gagal: ' + err.message, 'error');
            }
        });
    }
});