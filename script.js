// ============================================
// KONFIGURASI SUPABASE
// ============================================
// GANTI DENGAN SUPABASE URL DAN ANON KEY ANDA
const SUPABASE_URL = 'https://fvchqwfoufrsohmkwmbq.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_IDRD-5NP8jvKmRK_57XLsw_1dnDECg8';

// Headers untuk request ke Supabase
const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Prefer': 'return=representation'
};

// ============================================
// VARIABEL GLOBAL
// ============================================
let allData = [];

// ============================================
// NAVIGASI HALAMAN
// ============================================
function showPage(pageId) {
    // Sembunyikan semua halaman
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    // Tampilkan halaman yang dipilih
    document.getElementById(pageId).classList.add('active');
    
    // Jika halaman data, muat data
    if (pageId === 'page-data') {
        loadData();
    }
    
    // Scroll ke atas
    window.scrollTo(0, 0);
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3500);
}

// ============================================
// LOADING OVERLAY
// ============================================
function showLoading(show = true) {
    document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
}

// ============================================
// FOTO PREVIEW
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const fotoInput = document.getElementById('fotoInput');
    if (fotoInput) {
        fotoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(ev) {
                    const preview = document.getElementById('fotoPreview');
                    preview.src = ev.target.result;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// ============================================
// SUBMIT FORMULIR
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formPendaftaran');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Konfirmasi
            if (!confirm('Apakah data yang diisi sudah benar?')) return;
            
            showLoading(true);
            
            try {
                // Ambil data dari form
                const formData = {
                    nama_lengkap: document.getElementById('nama_lengkap').value.trim(),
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
                    biaya_pendaftaran: document.getElementById('biaya_pendaftaran').value.trim(),
                    infaq_bulanan: document.getElementById('infaq_bulanan').value.trim(),
                    uang_makan_bln: document.getElementById('uang_makan_bln').value.trim(),
                    titip_uang_jajan_bln: document.getElementById('titip_uang_jajan_bln').value.trim()
                };

                // Handle foto - simpan sebagai base64 (opsional)
                const fotoPreview = document.getElementById('fotoPreview');
                if (fotoPreview && fotoPreview.style.display !== 'none') {
                    formData.foto_url = fotoPreview.src;
                }

                // Validasi nama lengkap
                if (!formData.nama_lengkap) {
                    showToast('Nama lengkap wajib diisi!', 'error');
                    showLoading(false);
                    return;
                }

                // Kirim ke Supabase
                const response = await fetch(`${SUPABASE_URL}/rest/v1/pendaftaran`, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(formData)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Gagal menyimpan data');
                }

                const result = await response.json();
                
                showLoading(false);
                showToast('✅ Data berhasil disimpan!', 'success');
                
                // Tanya apakah ingin cetak
                if (confirm('Data berhasil disimpan! Apakah ingin mencetak formulir?')) {
                    printFormulir();
                }
                
            } catch (error) {
                showLoading(false);
                console.error('Error:', error);
                showToast('❌ Gagal menyimpan: ' + error.message, 'error');
            }
        });
    }
});

// ============================================
// CETAK FORMULIR
// ============================================
function printFormulir() {
    // Pastikan halaman form yang aktif
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-form').classList.add('active');
    
    setTimeout(() => {
        window.print();
    }, 300);
}

// ============================================
// LOAD DATA DARI SUPABASE
// ============================================
async function loadData() {
    const tbody = document.getElementById('dataBody');
    tbody.innerHTML = '<tr><td colspan="10" class="text-center">⏳ Memuat data...</td></tr>';
    
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/pendaftaran?select=*&order=created_at.desc`, {
            method: 'GET',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
        });

        if (!response.ok) {
            throw new Error('Gagal memuat data');
        }

        allData = await response.json();
        renderTable(allData);
        
    } catch (error) {
        console.error('Error loading data:', error);
        tbody.innerHTML = `<tr><td colspan="10" class="text-center">❌ Gagal memuat data: ${error.message}</td></tr>`;
        showToast('Gagal memuat data', 'error');
    }
}

// ============================================
// RENDER TABEL DATA
// ============================================
function renderTable(data) {
    const tbody = document.getElementById('dataBody');
    
    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">📭 Belum ada data pendaftar</td></tr>';
        return;
    }
    
    let html = '';
    data.forEach((item, index) => {
        const ttl = item.tempat_lahir ? 
            `${item.tempat_lahir}${item.tanggal_lahir ? ', ' + formatDate(item.tanggal_lahir) : ''}` : '-';
        const tglDaftar = item.created_at ? formatDateTime(item.created_at) : '-';
        
        html += `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${item.nama_lengkap || '-'}</strong></td>
                <td>${item.jenis_kelamin || '-'}</td>
                <td>${ttl}</td>
                <td>${item.nama_ayah || '-'}</td>
                <td>${item.nama_ibu || '-'}</td>
                <td>${item.no_telp || '-'}</td>
                <td>${item.nama_sekolah_asal || '-'}</td>
                <td>${tglDaftar}</td>
                <td class="action-btns">
                    <button class="btn btn-primary btn-sm" onclick="viewDetail(${item.id})">👁️</button>
                    <button class="btn btn-success btn-sm" onclick="printData(${item.id})">🖨️</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteData(${item.id})">🗑️</button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

// ============================================
// SEARCH / CARI DATA
// ============================================
function searchData() {
    const keyword = document.getElementById('searchInput').value.toLowerCase();
    
    if (!keyword) {
        renderTable(allData);
        return;
    }
    
    const filtered = allData.filter(item => {
        return (item.nama_lengkap && item.nama_lengkap.toLowerCase().includes(keyword)) ||
               (item.nama_ayah && item.nama_ayah.toLowerCase().includes(keyword)) ||
               (item.nama_ibu && item.nama_ibu.toLowerCase().includes(keyword)) ||
               (item.nama_sekolah_asal && item.nama_sekolah_asal.toLowerCase().includes(keyword)) ||
               (item.no_telp && item.no_telp.includes(keyword));
    });
    
    renderTable(filtered);
}

// ============================================
// VIEW DETAIL
// ============================================
function viewDetail(id) {
    const item = allData.find(d => d.id === id);
    if (!item) return;
    
    const ttl = item.tempat_lahir ? 
        `${item.tempat_lahir}${item.tanggal_lahir ? ', ' + formatDate(item.tanggal_lahir) : ''}` : '-';
    
    let fotoHtml = '';
    if (item.foto_url) {
        fotoHtml = `<img src="${item.foto_url}" style="width:120px;height:160px;object-fit:cover;border:1px solid #ccc;">`;
    } else {
        fotoHtml = '<span style="color:#999;">Tidak ada foto</span>';
    }
    
    const html = `
        <table class="detail-table">
            <tr><td>Nama Lengkap</td><td>:</td><td>${item.nama_lengkap || '-'}</td></tr>
            <tr><td>Nama Panggilan</td><td>:</td><td>${item.nama_panggilan || '-'}</td></tr>
            <tr><td>Jenis Kelamin</td><td>:</td><td>${item.jenis_kelamin || '-'}</td></tr>
            <tr><td>Tempat, Tanggal Lahir</td><td>:</td><td>${ttl}</td></tr>
            <tr><td>Anak Ke-</td><td>:</td><td>${item.anak_ke || '-'}</td></tr>
            <tr><td>Jumlah Saudara Kandung</td><td>:</td><td>${item.jumlah_saudara_kandung || '-'}</td></tr>
            <tr><td colspan="3" style="padding-top:15px;font-weight:bold;color:#1a5e1a;">Data Orang Tua</td></tr>
            <tr><td>Nama Ayah</td><td>:</td><td>${item.nama_ayah || '-'}</td></tr>
            <tr><td>Nama Ibu</td><td>:</td><td>${item.nama_ibu || '-'}</td></tr>
            <tr><td>Pekerjaan Ayah</td><td>:</td><td>${item.pekerjaan_ayah || '-'}</td></tr>
            <tr><td>Pekerjaan Ibu</td><td>:</td><td>${item.pekerjaan_ibu || '-'}</td></tr>
            <tr><td colspan="3" style="padding-top:15px;font-weight:bold;color:#1a5e1a;">Alamat</td></tr>
            <tr><td>Jalan</td><td>:</td><td>${item.alamat_jalan || '-'}</td></tr>
            <tr><td>Desa / Kelurahan</td><td>:</td><td>${item.alamat_desa_kelurahan || '-'}</td></tr>
            <tr><td>Kecamatan</td><td>:</td><td>${item.alamat_kecamatan || '-'}</td></tr>
            <tr><td>Kab. / Provinsi</td><td>:</td><td>${item.alamat_kab_provinsi || '-'}</td></tr>
            <tr><td>No. Telp</td><td>:</td><td>${item.no_telp || '-'}</td></tr>
            <tr><td colspan="3" style="padding-top:15px;font-weight:bold;color:#1a5e1a;">Asal Sekolah</td></tr>
            <tr><td>Nama Sekolah</td><td>:</td><td>${item.nama_sekolah_asal || '-'}</td></tr>
            <tr><td>Kelas</td><td>:</td><td>${item.kelas || '-'}</td></tr>
            <tr><td>Alamat Sekolah</td><td>:</td><td>${item.alamat_sekolah || '-'}</td></tr>
            <tr><td colspan="3" style="padding-top:15px;font-weight:bold;color:#1a5e1a;">Rincian Biaya</td></tr>
            <tr><td>Pendaftaran</td><td>:</td><td>${item.biaya_pendaftaran || '-'}</td></tr>
            <tr><td>Infaq Bulanan</td><td>:</td><td>${item.infaq_bulanan || '-'}</td></tr>
            <tr><td>Uang Makan /bln</td><td>:</td><td>${item.uang_makan_bln || '-'}</td></tr>
            <tr><td>Titip Uang Jajan /bln</td><td>:</td><td>${item.titip_uang_jajan_bln || '-'}</td></tr>
            <tr><td>Foto</td><td>:</td><td>${fotoHtml}</td></tr>
        </table>
    `;
    
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalDetail').style.display = 'flex';
}

// ============================================
// CLOSE MODAL
// ============================================
function closeModal() {
    document.getElementById('modalDetail').style.display = 'none';
}

// Tutup modal saat klik di luar
document.addEventListener('click', function(e) {
    if (e.target.id === 'modalDetail') {
        closeModal();
    }
});

// ============================================
// PRINT DATA DARI TABEL (ISI FORM LALU CETAK)
// ============================================
function printData(id) {
    const item = allData.find(d => d.id === id);
    if (!item) return;
    
    // Pindah ke halaman form
    showPage('page-form');
    
    // Isi form dengan data
    setTimeout(() => {
        document.getElementById('nama_lengkap').value = item.nama_lengkap || '';
        document.getElementById('nama_panggilan').value = item.nama_panggilan || '';
        document.getElementById('jenis_kelamin').value = item.jenis_kelamin || '';
        document.getElementById('tempat_lahir').value = item.tempat_lahir || '';
        document.getElementById('tanggal_lahir').value = item.tanggal_lahir || '';
        document.getElementById('anak_ke').value = item.anak_ke || '';
        document.getElementById('jumlah_saudara_kandung').value = item.jumlah_saudara_kandung || '';
        document.getElementById('nama_ayah').value = item.nama_ayah || '';
        document.getElementById('nama_ibu').value = item.nama_ibu || '';
        document.getElementById('pekerjaan_ayah').value = item.pekerjaan_ayah || '';
        document.getElementById('pekerjaan_ibu').value = item.pekerjaan_ibu || '';
        document.getElementById('alamat_jalan').value = item.alamat_jalan || '';
        document.getElementById('alamat_desa_kelurahan').value = item.alamat_desa_kelurahan || '';
        document.getElementById('alamat_kecamatan').value = item.alamat_kecamatan || '';
        document.getElementById('alamat_kab_provinsi').value = item.alamat_kab_provinsi || '';
        document.getElementById('no_telp').value = item.no_telp || '';
        document.getElementById('nama_sekolah_asal').value = item.nama_sekolah_asal || '';
        document.getElementById('kelas').value = item.kelas || '';
        document.getElementById('alamat_sekolah').value = item.alamat_sekolah || '';
        document.getElementById('biaya_pendaftaran').value = item.biaya_pendaftaran || '';
        document.getElementById('infaq_bulanan').value = item.infaq_bulanan || '';
        document.getElementById('uang_makan_bln').value = item.uang_makan_bln || '';
        document.getElementById('titip_uang_jajan_bln').value = item.titip_uang_jajan_bln || '';
        
        // Foto
        if (item.foto_url) {
            const fotoPreview = document.getElementById('fotoPreview');
            fotoPreview.src = item.foto_url;
            fotoPreview.style.display = 'block';
        }
        
        // Cetak setelah delay
        setTimeout(() => {
            window.print();
        }, 500);
    }, 300);
}

// ============================================
// PRINT DETAIL DARI MODAL
// ============================================
function printDetail() {
    window.print();
}

// ============================================
// DELETE DATA
// ============================================
async function deleteData(id) {
    const item = allData.find(d => d.id === id);
    if (!item) return;
    
    if (!confirm(`Yakin ingin menghapus data "${item.nama_lengkap}"?`)) return;
    
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/pendaftaran?id=eq.${id}`, {
            method: 'DELETE',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
        });

        if (!response.ok) {
            throw new Error('Gagal menghapus data');
        }

        showToast('✅ Data berhasil dihapus!', 'success');
        loadData(); // Refresh tabel
        
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ Gagal menghapus: ' + error.message, 'error');
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
}

// ============================================
// KEYBOARD SHORTCUT
// ============================================
document.addEventListener('keydown', function(e) {
    // Ctrl+P untuk print
    if (e.ctrlKey && e.key === 'p') {
        // Biarkan browser handle print secara default
    }
    
    // Escape untuk tutup modal
    if (e.key === 'Escape') {
        closeModal();
    }
});