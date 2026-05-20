<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Absensi Face Recognition</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/attendance.js'])
    @else
        <style>
            body{margin:0;font-family:ui-sans-serif,system-ui,sans-serif;background:#f8fafc;color:#0f172a}
            .container{max-width:960px;margin:0 auto;padding:24px}
            .btn{display:inline-flex;align-items:center;justify-content:center;padding:12px 18px;border-radius:0.5rem;border:1px solid #cbd5e1;background:#0f172a;color:#fff;font-weight:600;cursor:pointer}
            .btn-secondary{background:#e2e8f0;color:#0f172a;border-color:#cbd5e1}
            .card{background:#fff;border:1px solid #e2e8f0;border-radius:1rem;padding:24px;margin-top:16px;box-shadow:0 10px 30px rgba(15,23,42,.06)}
            .status{margin-top:12px;padding:12px;border-radius:0.75rem;background:#f8fafc;border:1px solid #cbd5e1}
            .grid{display:grid;gap:16px}
            .grid-2{grid-template-columns:1fr 1fr}
            .input{width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:0.75rem}
            .table{width:100%;border-collapse:collapse}
            .table th,.table td{border:1px solid #e2e8f0;padding:10px;text-align:left}
            .table th{background:#f1f5f9}
            .section-title{font-size:1.1rem;font-weight:700;margin-bottom:12px}
            .small-text{font-size:.95rem;color:#64748b}
        </style>
    @endif
    <script src="https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js"></script>
</head>
<body>
    <div class="container">
        <header class="flex items-center justify-between gap-4 mb-6">
            <div>
                <h1 class="text-3xl font-bold">Sistem Absensi Face Recognition</h1>
                <p class="small-text">Gunakan kamera untuk merekam wajah dan melakukan absensi otomatis.</p>
            </div>
            <a href="/" class="btn btn-secondary">Kembali</a>
        </header>

        <div class="card">
            <div class="section-title">Camera Live</div>
            <div class="grid grid-2">
                <div>
                    <video id="video" autoplay muted playsinline style="width:100%;border-radius:1rem;border:1px solid #cbd5e1;background:#000"></video>
                </div>
                <div>
                    <label class="section-title" for="nameInput">Nama untuk pendaftaran</label>
                    <input id="nameInput" class="input" placeholder="Masukkan nama Anda" />
                    <div class="mt-4 flex gap-3 flex-wrap">
                        <button id="registerButton" class="btn">Daftar Wajah</button>
                        <button id="attendanceButton" class="btn btn-secondary">Absen Sekarang</button>
                    </div>
                    <div id="status" class="status">Status: menunggu kamera dan model siap...</div>
                    <div class="mt-4 text-sm text-[#475569]">Catatan: simpan wajah dengan nama terlebih dahulu, lalu gunakan tombol "Absen Sekarang" untuk melakukan pengecekan.</div>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="section-title">Riwayat Absensi</div>
            <table class="table" id="attendanceTable">
                <thead>
                    <tr><th>Waktu</th><th>Nama</th><th>Hasil</th></tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    </div>
</body>
</html>
