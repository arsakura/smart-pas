import { Hono } from 'hono'

const app = new Hono()

// ===== HTML FRONTEND (embedded as template literal) =====
const htmlPage = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SMART PAS - Sistem Penilaian Interaktif</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        :root {
            --pastel-bg: #f8fafc;
            --pastel-card: #ffffff;
            --pastel-primary: #818cf8;
            --pastel-secondary: #c084fc;
            --pastel-accent: #34d399;
            --pastel-text: #334155;
            --pastel-warning: #f6ad55;
        }
        body {
            background-color: var(--pastel-bg);
            color: var(--pastel-text);
            font-family: system-ui, -apple-system, sans-serif;
        }
        .pastel-card {
            background-color: var(--pastel-card);
            border: 1px solid #e2e8f0;
            border-radius: 1rem;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .btn-pastel-primary {
            background-color: #818cf8;
            color: white;
            transition: all 0.2s;
        }
        .btn-pastel-primary:hover { background-color: #6366f1; }
        .btn-pastel-secondary { background-color: #c084fc; color: white; }
        .btn-pastel-secondary:hover { background-color: #a855f7; }
        .btn-pastel-warning { background-color: #f6ad55; color: white; }
        .hidden { display: none !important; }
        .input-field {
            width: 100%; padding: 0.75rem 1rem;
            border: 1px solid #cbd5e1;
            border-radius: 0.5rem;
            font-size: 1rem;
            transition: border-color 0.2s;
        }
        .input-field:focus {
            outline: none;
            border-color: #818cf8;
            box-shadow: 0 0 0 3px #e0e7ff;
        }
        .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            padding: 0.25rem 0.5rem;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-weight: 500;
        }
        .status-badge.selesai { background-color: #d1fae5; color: #059669; }
        .status-badge.belum { background-color: #fef3c7; color: #d97706; }
    </style>
</head>
<body class="p-4 sm:p-8 min-h-screen">
    <div class="max-w-4xl mx-auto">

        <!-- LOGIN MODAL -->
        <div id="loginModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                <div class="text-center mb-6">
                    <h2 class="text-3xl font-bold text-indigo-600 mb-2">SMART PAS</h2>
                    <p class="text-slate-500 text-sm">Sistem Penilaian Akhir Semester Interaktif (PID)</p>
                </div>

                <div class="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-6 text-xs text-indigo-700">
                    <p class="font-bold mb-1">🔐 Info Akun Default:</p>
                    <p>• <strong>Guru (Admin)</strong>: username: <code class="bg-white px-1 py-0.5 rounded border">guru</code> | password: <code class="bg-white px-1 py-0.5 rounded border">admin123</code></p>
                    <p>• <strong>Siswa</strong>: username: <code class="bg-white px-1 py-0.5 rounded border">siswa</code>, <code class="bg-white px-1 py-0.5 rounded border">budi</code>, <code class="bg-white px-1 py-0.5 rounded border">siti</code> | password: <code class="bg-white px-1 py-0.5 rounded border">siswa123</code></p>
                </div>

                <form id="loginForm" onsubmit="handleLogin(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Username</label>
                        <input type="text" id="loginUsername" required class="input-field" placeholder="Masukkan username...">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Password</label>
                        <input type="password" id="loginPassword" required class="input-field" placeholder="Masukkan password...">
                    </div>
                    <button type="submit" class="w-full py-3 btn-pastel-primary rounded-xl font-bold shadow-md">
                        Masuk Sistem
                    </button>
                    <p id="loginError" class="text-rose-500 text-sm text-center font-medium hidden">Username atau password salah!</p>
                </form>
            </div>
        </div>

        <!-- MAIN APP CONTENT -->
        <div id="mainApp" class="hidden">
            <!-- Header -->
            <header class="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 pastel-card p-6">
                <div>
                    <h1 id="appTitle" class="text-2xl font-bold text-indigo-600">SMART PAS</h1>
                    <p id="userRoleBadge" class="text-sm font-medium text-slate-500">Login sebagai: -</p>
                </div>
                <div class="flex gap-3">
                    <button onclick="logout()" class="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-medium hover:bg-rose-100 transition">
                        Keluar (Logout)
                    </button>
                </div>
            </header>

            <!-- STUDENT EXAM INTERFACE -->
            <div id="studentView" class="pastel-card p-6 sm:p-8 hidden">
                <div id="examWelcome" class="text-center py-8">
                    <h2 class="text-3xl font-bold text-slate-700 mb-4">Ujian Akhir Semester Interaktif</h2>
                    <p class="text-slate-500 mb-6">Silakan kerjakan soal dengan teliti. Waktu per soal adalah 60 detik.</p>
                    <button onclick="startExam()" class="px-8 py-4 btn-pastel-primary rounded-2xl font-bold text-lg shadow-lg">
                        Mulai Mengerjakan Ujian
                    </button>
                </div>

                <div id="examBox" class="hidden">
                    <div class="flex justify-between items-center mb-6 border-b pb-4">
                        <div>
                            <span class="text-xs font-bold text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full uppercase">Soal Ujian</span>
                            <h3 class="text-lg font-bold text-slate-700 mt-2">Matematika Wajib Kelas X</h3>
                        </div>
                        <div class="text-3xl font-mono font-bold text-rose-500 bg-rose-50 px-4 py-2 rounded-xl" id="timer">01:00</div>
                    </div>

                    <div class="mb-6">
                        <div class="text-sm font-semibold text-slate-400 mb-2">Soal <span id="currentNum">1</span> dari <span id="totalNum">5</span></div>
                        <div class="text-xl text-slate-800 font-medium mb-6" id="questionText">Pertanyaan ujian...</div>
                        <div class="space-y-3" id="optionsContainer">
                            <!-- Options injected by JS -->
                        </div>
                    </div>

                    <div class="flex justify-between border-t pt-4">
                        <button onclick="prevQuestion()" id="prevBtn" class="px-6 py-2 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200" disabled>Sebelumnya</button>
                        <button onclick="nextQuestion()" id="nextBtn" class="px-6 py-2 btn-pastel-primary rounded-xl font-bold shadow">Berikutnya</button>
                    </div>
                </div>

                <div id="examResult" class="text-center py-12 hidden">
                    <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 font-bold shadow">✓</div>
                    <h2 class="text-3xl font-bold text-slate-700 mb-2">Ujian Selesai!</h2>
                    <p class="text-slate-500 mb-6">Hasil ujian Anda telah direkam otomatis oleh server guru.</p>
                    <div class="text-5xl font-extrabold text-indigo-600 mb-8" id="finalScore">Nilai: 100</div>
                    <button onclick="location.reload()" class="px-6 py-3 btn-pastel-primary rounded-xl font-bold">Kembali ke Menu Utama</button>
                </div>
            </div>

            <!-- TEACHER / ADMIN DASHBOARD -->
            <div id="adminView" class="hidden space-y-6">
                <!-- Stats Grid -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div class="pastel-card p-6 border-l-4 border-indigo-400">
                        <div class="text-slate-500 text-sm font-medium">Total Soal Ujian</div>
                        <div class="text-3xl font-bold text-slate-700 mt-1" id="statQuestions">5</div>
                    </div>
                    <div class="pastel-card p-6 border-l-4 border-purple-400">
                        <div class="text-slate-500 text-sm font-medium">Total Murid Terdaftar</div>
                        <div class="text-3xl font-bold text-slate-700 mt-1" id="statStudents">3</div>
                    </div>
                    <div class="pastel-card p-6 border-l-4 border-emerald-400">
                        <div class="text-slate-500 text-sm font-medium">Status Sistem</div>
                        <div class="text-xl font-bold text-emerald-600 mt-2">Aktif / Online</div>
                    </div>
                </div>

                <!-- Admin Tabs -->
                <div class="flex gap-2 border-b pb-2">
                    <button onclick="switchAdminTab('questions')" id="tabBtnQuestions" class="px-4 py-2 rounded-xl font-medium btn-pastel-primary">Kelola Soal</button>
                    <button onclick="switchAdminTab('students')" id="tabBtnStudents" class="px-4 py-2 rounded-xl font-medium bg-white text-slate-600 border hover:bg-slate-50">Record Nilai Murid</button>
                    <button onclick="switchAdminTab('users')" id="tabBtnUsers" class="px-4 py-2 rounded-xl font-medium bg-white text-slate-600 border hover:bg-slate-50">Manajemen Password User</button>
                </div>

                <!-- Tab 1: Soal -->
                <div id="adminQuestions" class="pastel-card p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-slate-700">Daftar Soal Ujian</h3>
                        <button onclick="alert('Fitur tambah soal aktif')" class="px-4 py-2 btn-pastel-primary rounded-xl text-sm font-bold">+ Tambah Soal</button>
                    </div>
                    <div class="space-y-3" id="adminQuestionList"></div>
                </div>

                <!-- Tab 2: Siswa & Nilai -->
                <div id="adminStudents" class="pastel-card p-6 hidden">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-slate-700">Record Nilai & Keaktifan Murid</h3>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b bg-slate-50 text-slate-500 text-sm">
                                    <th class="p-3">Nama Siswa</th>
                                    <th class="p-3">Username</th>
                                    <th class="p-3">Kelas</th>
                                    <th class="p-3">Status</th>
                                    <th class="p-3">Nilai Akhir</th>
                                </tr>
                            </thead>
                            <tbody id="adminStudentTable"></tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 3: Manajemen Password User (Admin Only) -->
                <div id="adminUsers" class="pastel-card p-6 hidden">
                    <h3 class="text-xl font-bold text-slate-700 mb-2">Manajemen Password Akun (Admin Control)</h3>
                    <p class="text-slate-500 text-sm mb-6">Hanya akun Guru (admin) yang berhak mengubah password seluruh pengguna sistem.</p>
                    
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-slate-600 mb-1">Pilih User Target</label>
                                <select id="targetUserSelect" class="input-field">
                                    <option value="guru">guru (Admin)</option>
                                    <option value="siswa">siswa (Siswa)</option>
                                    <option value="budi">budi (Siswa)</option>
                                    <option value="siti">siti (Siswa)</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-slate-600 mb-1">Password Baru</label>
                                <input type="text" id="newPasswordInput" class="input-field" placeholder="Masukkan password baru...">
                            </div>
                            <button onclick="changeUserPassword()" class="px-6 py-3 btn-pastel-secondary rounded-xl font-bold w-full">
                                Perbarui Password User
                            </button>
                            <p id="passwordMsg" class="text-emerald-600 text-sm font-medium hidden">Password berhasil diperbarui!</p>
                        </div>
                        <div class="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 text-sm text-indigo-900 flex flex-col justify-center">
                            <h4 class="font-bold mb-2">ℹ️ Catatan Keamanan:</h4>
                            <p class="mb-2">Sistem menggunakan pembatasan akses berbasis peran (Role-Based Access Control).</p>
                            <p>Siswa tidak memiliki akses ke menu ini dan hanya dapat mengerjakan soal ujian sesuai jadwal.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        let currentUser = null;
        let questions = [
            { id: 1, text: "Berapakah hasil dari 12 x 12?", options: ["120", "144", "154"], answer: 1 },
            { id: 2, text: "Apa ibukota negara Indonesia?", options: ["Bandung", "Jakarta", "Medan"], answer: 1 },
            { id: 3, text: "Rumus luas lingkaran dengan jari-jari r adalah...", options: ["2 * pi * r", "pi * r^2", "4/3 * pi * r^3"], answer: 1 },
            { id: 4, text: "Planet terdekat dengan matahari adalah...", options: ["Venus", "Mars", "Merkurius"], answer: 2 },
            { id: 5, text: "Siapakah penemu mesin lampu pijar?", options: ["Nikola Tesla", "Albert Einstein", "Thomas Edison"], answer: 2 }
        ];
        let students = [
            { id: 1, name: "Budi Santoso", username: "budi", class: "X IPA 1", status: "Selesai", score: 100 },
            { id: 2, name: "Siti Aminah", username: "siti", class: "X IPA 1", status: "Selesai", score: 80 },
            { id: 3, name: "Ahmad Dani", username: "ahmad", class: "X IPA 2", status: "Belum", score: "-" }
        ];
        let currentIndex = 0;
        let score = 0;
        let timer = null;
        let timeLeft = 60;

        // ===== AUTHENTICATION FUNCTIONS =====

        async function handleLogin(e) {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value.trim();

            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (data.success) {
                currentUser = data;
                localStorage.setItem('smartpas_user', JSON.stringify(data));
                initApp();
            } else {
                document.getElementById('loginError').classList.remove('hidden');
            }
        }

        function checkStoredLogin() {
            const stored = localStorage.getItem('smartpas_user');
            if (stored) {
                currentUser = JSON.parse(stored);
                initApp();
            }
        }

        function initApp() {
            document.getElementById('loginModal').classList.add('hidden');
            document.getElementById('mainApp').classList.remove('hidden');
            const badge = document.getElementById('userRoleBadge');
            badge.textContent = 'Login sebagai: ' + currentUser.username + ' (' + currentUser.role.toUpperCase() + ')';

            if (currentUser.role === 'admin') {
                document.getElementById('adminView').classList.remove('hidden');
                document.getElementById('studentView').classList.add('hidden');
                renderAdminData();
            } else {
                document.getElementById('studentView').classList.remove('hidden');
                document.getElementById('adminView').classList.add('hidden');
            }
        }

        function logout() {
            localStorage.removeItem('smartpas_user');
            location.reload();
        }

        // Student Exam Functions
        function startExam() {
            document.getElementById('examWelcome').classList.add('hidden');
            document.getElementById('examBox').classList.remove('hidden');
            currentIndex = 0;
            score = 0;
            loadQuestion();
            startTimer();
        }

        function loadQuestion() {
            const q = questions[currentIndex];
            document.getElementById('currentNum').textContent = currentIndex + 1;
            document.getElementById('totalNum').textContent = questions.length;
            document.getElementById('questionText').textContent = q.text;

            const container = document.getElementById('optionsContainer');
            container.innerHTML = '';
            q.options.forEach((opt, idx) => {
                container.innerHTML += `
                    <label class="block p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-indigo-50 transition">
                        <input type="radio" name="examOpt" value="${idx}" class="mr-3"> ${String.fromCharCode(65 + idx)}. ${opt}
                    </label>
                `;
            });

            document.getElementById('prevBtn').disabled = currentIndex === 0;
            document.getElementById('nextBtn').textContent = currentIndex === questions.length - 1 ? 'Selesai' : 'Berikutnya';
        }

        function startTimer() {
            timeLeft = 60;
            if (timer) clearInterval(timer);
            timer = setInterval(() => {
                timeLeft--;
                document.getElementById('timer').textContent = '00:' + (timeLeft < 10 ? '0' : '') + timeLeft;
                if (timeLeft <= 0) {
                    clearInterval(timer);
                    nextQuestion();
                }
            }, 1000);
        }

        function prevQuestion() {
            if (currentIndex > 0) {
                currentIndex--;
                loadQuestion();
                startTimer();
            }
        }

        function nextQuestion() {
            const selected = document.querySelector('input[name="examOpt"]:checked');
            if (selected && parseInt(selected.value) === questions[currentIndex].answer) {
                score += (100 / questions.length);
            }

            if (currentIndex < questions.length - 1) {
                currentIndex++;
                loadQuestion();
                startTimer();
            } else {
                clearInterval(timer);
                document.getElementById('examBox').classList.add('hidden');
                document.getElementById('examResult').classList.remove('hidden');
                const final = Math.round(score);
                document.getElementById('finalScore').textContent = 'Nilai: ' + final;

                fetch('/api/record-result', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: currentUser.username, score: final })
                });
            }
        }

        // Admin Dashboard Functions
        function renderAdminData() {
            const qList = document.getElementById('adminQuestionList');
            qList.innerHTML = '';
            questions.forEach((q, i) => {
                qList.innerHTML += `<div class="p-4 bg-slate-50 border rounded-xl flex justify-between items-center">
                    <div><span class="font-bold text-indigo-600">Soal ${i+1}:</span> ${q.text}</div>
                </div>`;
            });

            const sTable = document.getElementById('adminStudentTable');
            sTable.innerHTML = '';
            students.forEach(s => {
                sTable.innerHTML += `<tr class="border-b">
                    <td class="p-3 font-medium">${s.name}</td>
                    <td class="p-3 text-slate-500">${s.username}</td>
                    <td class="p-3">${s.class}</td>
                    <td class="p-3"><span class="px-2 py-1 text-xs ${s.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'} rounded-full">${s.status}</span></td>
                    <td class="p-3 font-bold text-indigo-600">${s.score}</td>
                </tr>`;
            });
        }

        function switchAdminTab(tab) {
            ['questions', 'students', 'users'].forEach(t => {
                document.getElementById('admin' + t.charAt(0).toUpperCase() + t.slice(1)).classList.add('hidden');
                document.getElementById('tabBtn' + t.charAt(0).toUpperCase() + t.slice(1)).className = `px-4 py-2 rounded-xl font-medium bg-white text-slate-600 border hover:bg-slate-50`;
            });
            document.getElementById('admin' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.remove('hidden');
            document.getElementById('tabBtn' + tab.charAt(0).toUpperCase() + tab.slice(1)).className = `px-4 py-2 rounded-xl font-medium btn-pastel-primary`;
        }

        async function changeUserPassword() {
            const targetUser = document.getElementById('targetUserSelect').value;
            const newPassword = document.getElementById('newPasswordInput').value.trim();

            if (!newPassword) {
                alert('Password baru tidak boleh kosong!');
                return;
            }

            const res = await fetch('/api/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    current_user: currentUser.username,
                    target_user: targetUser,
                    new_password: newPassword
                })
            });

            const data = await res.json();
            if (data.success) {
                const msg = document.getElementById('passwordMsg');
                msg.classList.remove('hidden');
                setTimeout(() => msg.classList.add('hidden'), 3000);
                document.getElementById('newPasswordInput').value = '';
            } else {
                alert(data.error || 'Gagal mengubah password');
            }
        }

        // Initialize on load
        document.addEventListener('DOMContentLoaded', checkStoredLogin);
    </script>
</body>
</html>`;

// ===== API ROUTES =====

// Health check
app.get('/api/health', (c) => c.json({ status: 'OK', message: 'SMART PAS API Running' }));

// Authentication endpoints
app.post('/api/login', async (c) => {
    const { username, password } = await c.req.json();
    if (users[username] && users[username].password === password) {
        return c.json({
            success: true,
            username: username,
            role: users[username].role,
            class: users[username].class || ''
        });
    }
    return c.json({ success: false, error: 'Invalid credentials' }, 401);
});

app.post('/api/logout', (c) => {
    return c.json({ success: true });
});

// Admin-only password reset endpoint
app.post('/api/reset-password', async (c) => {
    const { current_user, target_user, new_password } = await c.req.json();
    
    // Only admin can reset passwords
    if (!users[current_user] || users[current_user].role !== 'admin') {
        return c.json({ success: false, error: 'Unauthorized: Only admin can reset passwords' }, 403);
    }
    
    // Update password for target user
    if (users[target_user]) {
        users[target_user].password = new_password;
        return c.json({ success: true, message: 'Password updated successfully for ' + target_user });
    }
    
    return c.json({ success: false, error: 'User not found' }, 404);
});

// Record exam results
app.post('/api/record-result', async (c) => {
    const { username, score } = await c.req.json();
    const student = students.find(s => s.username === username);
    if (student) {
        student.score = score;
        student.status = 'Selesai';
    }
    return c.json({ success: true });
});

// Questions API
app.get('/api/questions', (c) => {
    return c.json({ questions });
});

// Students API
app.get('/api/students', (c) => {
    return c.json({ students });
});

app.post('/api/students', (c) => {
    const { name, username, cls } = await c.req.json();
    const newStudent = {
        id: students.length + 1,
        name: name || 'Siswa Baru',
        username: username || 'user_' + (students.length + 1),
        class: cls || 'X Umum',
        status: 'Belum',
        score: '-'
    };
    students.push(newStudent);
    return c.json({ success: true, student: newStudent });
});

// Serve the HTML frontend
app.get('*', (c) => c.html(htmlPage));

export default app;

// ===== USER DATABASE (in-memory, expandable to D1) =====
const users = {
    'guru': { password: 'admin123', role: 'admin' },
    'siswa': { password: 'siswa123', role: 'student', class: 'X IPA 1' },
    'budi': { password: 'budi123', role: 'student', class: 'X IPA 1' },
    'siti': { password: 'siti123', role: 'student', class: 'X IPA 1' }
};
