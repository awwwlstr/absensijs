const MODEL_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights';
const video = document.getElementById('video');
const nameInput = document.getElementById('nameInput');
const registerButton = document.getElementById('registerButton');
const attendanceButton = document.getElementById('attendanceButton');
const status = document.getElementById('status');
const attendanceTableBody = document.querySelector('#attendanceTable tbody');

function setStatus(text, isError = false) {
  status.textContent = `Status: ${text}`;
  status.style.color = isError ? '#b91c1c' : '#0f172a';
  status.style.backgroundColor = isError ? '#fee2e2' : '#f8fafc';
  status.style.borderColor = isError ? '#fecaca' : '#cbd5e1';
}

function saveDescriptors(descriptors) {
  localStorage.setItem('faceDescriptors', JSON.stringify(descriptors));
}

function loadDescriptors() {
  try {
    return JSON.parse(localStorage.getItem('faceDescriptors') || '[]');
  } catch {
    return [];
  }
}

function saveAttendance(record) {
  const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
  records.unshift(record);
  localStorage.setItem('attendanceRecords', JSON.stringify(records.slice(0, 20)));
  renderAttendance();
}

function renderAttendance() {
  const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
  attendanceTableBody.innerHTML = records.map(item => `
    <tr>
      <td>${item.time}</td>
      <td>${item.name}</td>
      <td>${item.result}</td>
    </tr>
  `).join('');
}

async function setupCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    video.srcObject = stream;
    await video.play();
    setStatus('Kamera siap. Muat model wajah...');
  } catch (err) {
    setStatus('Tidak dapat mengakses kamera. Pastikan izin diberikan.', true);
    console.error(err);
  }
}

async function loadFaceModels() {
  try {
    await Promise.all([
      faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
    ]);
    setStatus('Model face recognition sudah dimuat. Silakan daftar wajah atau absen.');
  } catch (err) {
    setStatus('Gagal memuat model face recognition.', true);
    console.error(err);
  }
}

function getCanvasSnapshot() {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function createDescriptor() {
  const snapshot = getCanvasSnapshot();
  const detection = await faceapi.detectSingleFace(snapshot).withFaceLandmarks().withFaceDescriptor();
  if (!detection) {
    throw new Error('Wajah tidak terdeteksi. Pastikan wajah terlihat jelas di kamera.');
  }
  return detection.descriptor;
}

async function registerFace() {
  const name = nameInput.value.trim();
  if (!name) {
    setStatus('Isi nama terlebih dahulu untuk mendaftar wajah.', true);
    return;
  }
  try {
    setStatus('Mendeteksi wajah untuk pendaftaran...');
    const descriptor = await createDescriptor();
    const saved = loadDescriptors();
    saved.push({ name, descriptor: Array.from(descriptor) });
    saveDescriptors(saved);
    setStatus(`Wajah ${name} berhasil didaftarkan. Silakan absen sekarang.`);
  } catch (err) {
    setStatus(err.message, true);
    console.error(err);
  }
}

function buildFaceMatcher() {
  const saved = loadDescriptors();
  if (!saved.length) return null;
  const labeledDescriptors = saved.reduce((list, item) => {
    const floatDescriptor = new Float32Array(item.descriptor);
    list.push(new faceapi.LabeledFaceDescriptors(item.name, [floatDescriptor]));
    return list;
  }, []);
  return new faceapi.FaceMatcher(labeledDescriptors, 0.5);
}

async function attendanceCheck() {
  const matcher = buildFaceMatcher();
  if (!matcher) {
    setStatus('Belum ada wajah yang terdaftar. Silakan daftar dulu.', true);
    return;
  }
  try {
    setStatus('Mendeteksi wajah untuk absensi...');
    const snapshot = getCanvasSnapshot();
    const detection = await faceapi.detectSingleFace(snapshot).withFaceLandmarks().withFaceDescriptor();
    if (!detection) {
      setStatus('Wajah tidak terdeteksi saat absensi. Coba lagi.', true);
      saveAttendance({ time: new Date().toLocaleString(), name: '-', result: 'Gagal: wajah tidak terdeteksi' });
      return;
    }
    const bestMatch = matcher.findBestMatch(detection.descriptor);
    if (bestMatch.label === 'unknown') {
      setStatus('Wajah tidak cocok dengan hasil pendaftaran. Mohon daftar kembali.', true);
      saveAttendance({ time: new Date().toLocaleString(), name: '-', result: 'Gagal: tidak cocok' });
      return;
    }
    setStatus(`Absensi berhasil: ${bestMatch.label}`);
    saveAttendance({ time: new Date().toLocaleString(), name: bestMatch.label, result: 'Berhasil' });
  } catch (err) {
    setStatus('Terjadi kesalahan saat absensi.', true);
    console.error(err);
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  await setupCamera();
  await loadFaceModels();
  renderAttendance();
  registerButton.addEventListener('click', registerFace);
  attendanceButton.addEventListener('click', attendanceCheck);
});
