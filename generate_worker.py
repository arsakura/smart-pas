import json
import os

html_content = '''<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SMART PAS - Login & Assessment</title>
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
    </style>
</head>
<body class="p-4 sm:p-8 min-h-screen">
    <div class="max-w-md mx-auto mt-8">

        <!-- Auth Modal -->
        <div id="authModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 hidden">
            <div class="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 mt-20 shadow-2xl">
                <h2 id="modalTitle" class="text-2xl font-bold text-slate-800 text-center mb-6">Login SMART PAS</h2>
                
                <form id="authForm" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-2">Username</label>
                        <input type="text" id="authUsername" required class="input-field" placeholder="Masukkan username">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-2">Password</label>
                        <input type="password" id="authPassword" required class="input-field" placeholder="Masukkan password">
                    </div>
                    
                    <button type="submit" 
                            id="authSubmitBtn"
                            class="w-full px-6 py-3 rounded-lg font-medium btn-pastel-primary text-white">
                        Login
                    </button>
                </form>

                <div id="modalFooter" class="mt-6 text-center text-slate-500 text-sm hidden">
                    <p>Belum memiliki akun? <span id="toggleLink" class="font-medium text-pastel-primary cursor-pointer">Daftar sekarang</span></p>
                    <p id="errorMsg" class="text-pastel-warning mt-2 hidden">Username atau password salah!</p>
                </div>
            </div>
        </div>

        <!-- Content Areas -->
        <main id="appContent" class="hidden">
            <!-- Header -->
            <header class="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 id="pageTitle" class="text-3xl font-bold text-indigo-600">SMART PAS</h1>
                    <p id="pageSubtitle" class="text-slate-500">Sistem Penilaian Akhir Semester Interaktif (PID)</p>
                </div>
                <div class="flex gap-2">
                    <button onclick="logout()" id="userRoleBtn" class="px-4 py-2 rounded-lg font-medium bg-white text-indigo-600 border border-indigo-200 shadow-sm hover:bg-indigo-50">Mode Siswa</button>
                    <button id="adminBtn" class="px-4 py-2 rounded-lg font-medium btn-pastel-primary shadow-sm hidden">Dashboard Guru</button>
                </div>
            </header>

            <!-- STUDENT EXAM AREA -->
            <div id="studentView" class="pastel-card p-6 sm:p-8">
                <div id="studentWelcome" class="text-center mb-8">
                    <h2 class="text-2xl font-bold text-slate-700 mb-4">Selamat Datang!</h2>
                    <p id="studentNameDisplay" class="text-slate-500">Silakan login untuk memulai ujian</p>
                    <button onclick="startStudentExam()" id="startExamBtn" class="px-6 py-3 btn-pastel-primary rounded-lg font-bold mt-4">Mulai Ujian</button>
                </div>

                <div id="studentExamPanel" class="pastel-card p-6 sm:p-8 hidden">
                    <div class="flex justify-between items-center mb-6 border-b pb-4">
                        <div>
                            <h3 class="text-xl font-bold text-slate-700" id="examTitle">Ujian Matematika Kelas X</h3>
                            <p class="text-sm text-slate-500" id="studentDisplay">Siswa: -</p>
                        </div>
                        <div class="text-3xl font-mono font-bold text-rose-500 bg-rose-50 px-4 py-2 rounded-xl" id="timer">01:00</div>
                    </div>

                    <div class="mb-6">
                        <div class="text-lg font-semibold text-indigo-600 mb-2">Soal <span id="currentNum">1</span> dari <span id="totalNum">5</span></div>
                        <div class="text-xl text-slate-800 font-medium mb-4" id="questionText">Silakan login untuk memulai ujian</div>
                        <div class="space-y-3" id="optionsContainer">
                            <!-- Options injected dynamically -->
                        </div>
                    </div>

                    <div class="flex justify-between border-t pt-4">
                        <button onclick="prevQuestion()" id="prevBtn" class="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 disabled:opacity-50" disabled>Sebelumnya</button>
                        <button onclick="nextQuestion()" id="nextBtn" class="px-6 py-2 btn-pastel-primary rounded-lg font-bold">Berikutnya</button>
                    </div>
                </div>

                <div id="studentResultPanel" class="pastel-card p-8 text-center hidden">
                    <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 font-bold">✓</div>
                    <h2 class="text-3xl font-bold text-slate-700 mb-2">Ujian Selesai!</h2>
                    <p class="text-lg text-slate-500 mb-6">Jawaban Anda telah terekam di sistem server.</p>
                    <div class="text-4xl font-extrabold text-indigo-600 mb-6" id="finalScoreDisplay">Nilai: 0</div>
                    <button onclick="location.reload()" class="px-6 py-3 btn-pastel-primary rounded-lg font-bold">Kembali ke Beranda</button>
                </div>
            </div>

            <!-- ADMIN DASHBOARD -->
            <div id="adminView" class="pastel-card p-6 sm:p-8 hidden">
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-8">
                    <div class="pastel-card p-6 border-l-4 border-indigo-400">
                        <div class="text-slate-500 text-sm font-medium">Total Soal</div>
                        <div class="text-3xl font-bold text-slate-700 mt-1" id="statQuestions">5</div>
                    </div>
                    <div class="pastel-card p-6 border-l-4 border-purple-400">
                        <div class="text-slate-500 text-sm font-medium">Total Murid</div>
                        <div class="text-3xl font-bold text-slate-700 mt-1" id="statStudents">12</div>
                    </div>
                    <div class="pastel-card p-6 border-l-4 border-emerald-400">
                        <div class="text-slate-500 text-sm font-medium">Rata-rata Nilai</div>
                        <div class="text-3xl font-bold text-slate-700 mt-1">85.4</div>
                    </div>
                    <div class="pastel-card p-6 border-l-4 border-amber-400">
                        <div class="text-slate-500 text-sm font-medium">Status Ujian</div>
                        <div class="text-xl font-bold text-emerald-600 mt-2">Aktif</div>
                    </div>
                </div>

                <div class="flex gap-2 mb-6 border-b pb-4">
                    <button onclick="switchTab('questions')" id="tabBtnQuestions" class="px-4 py-2 rounded-lg font-medium btn-pastel-primary">Kelola Soal</button>
                    <button onclick="switchTab('students')" id="tabBtnStudents" class="px-4 py-2 rounded-lg font-medium bg-white text-slate-600 border hover:bg-slate-50">Kelola Murid & Nilai</button>
                    <button onclick="switchTab('materials')" id="tabBtnMaterials" class="px-4 py-2 rounded-lg font-medium bg-white text-slate-600 border hover:bg-slate-50">Materi Ajar</button>
                </div>

                <!-- Tab 1: Kelola Soal -->
                <div id="tabQuestions" class="pastel-card p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-slate-700">Daftar Soal Ujian</h3>
                        <button onclick="openAddQuestionModal()" class="px-4 py-2 btn-pastel-primary rounded-lg text-sm font-bold">+ Tambah Soal Baru</button>
                    </div>
                    <div class="space-y-4" id="adminQuestionList"></div>
                </div>

                <!-- Tab 2: Kelola Murid & Nilai -->
                <div id="tabStudents" class="pastel-card p-6 hidden">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-slate-700">Daftar Murid & Record Nilai</h3>
                        <button onclick="addNewStudent()" class="px-4 py-2 btn-pastel-secondary rounded-lg text-sm font-bold">+ Tambah Murid</button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b bg-slate-50 text-slate-500">
                                    <th class="p-3">Nama Murid</th>
                                    <th class="p-3">Kelas</th>
                                    <th class="p-3">Status Ujian</th>
                                    <th class="p-3">Nilai Akhir</th>
                                    <th class="p-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody id="studentTableBody"></tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 3: Materi Ajar -->
                <div id="tabMaterials" class="pastel-card p-6 hidden">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-slate-700">Materi & Dokumen Pembelajaran</h3>
                        <button onclick="uploadMaterial()" class="px-4 py-2 btn-pastel-primary rounded-lg text-sm font-bold">+ Upload Materi (PDF/DOCX)</button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4" id="materialGrid">
                        <div class="p-4 border rounded-xl bg-slate-50">
                            <div class="font-bold text-indigo-600 mb-1">Modul_Matematika_X.pdf</div>
                            <div class="text-xs text-slate-400 mb-3">Diunggah 2 Des 2026</div>
                            <button class="text-xs px-3 py-1 bg-white border rounded text-slate-600 hover:bg-slate-100">Unduh / Preview</button>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <!-- Modal Tambah Soal -->
        <div id="questionModal" class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 hidden">
            <div class="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl">
                <h3 class="text-xl font-bold text-slate-700 mb-4">Tambah Soal Baru</h3>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Pertanyaan Soal</label>
                        <textarea id="newQuestionText" rows="3" class="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400" placeholder="Tulis soal di sini..."></textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Pilihan A</label>
                        <input type="text" id="optA" class="w-full p-2 border rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Pilihan B</label>
                        <input type="text" id="optB" class="w-full p-2 border rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Pilihan C</label>
                        <input type="text" id="optC" class="w-full p-2 border rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-600 mb-1">Jawaban Benar (0=A, 1=B, 2=C)</label>
                        <input type="number" id="correctOpt" min="0" max="2" value="0" class="w-full p-2 border rounded-lg">
                    </div>
                </div>
                <div class="flex justify-end gap-2 mt-6">
                    <button onclick="closeModal()" class="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg">Batal</button>
                    <button onclick="saveNewQuestion()" class="px-4 py-2 btn-pastel-primary rounded-lg font-bold">Simpan Soal</button>
                </div>
            </div>
        </div>

        <script>
            // ===== AUTH SYSTEM =====
            
            // Default credentials - only admin can change these!
            const DEFAULT_CREDENTIALS = {
                admin: { username: 'guru', password: 'admin123', role: 'admin' },
                student: { username: 'siswa', password: 'siswa123', role: 'student', class: 'X IPA 1' }
            };

            // Store current user session
            let currentUser = null;

            // Check if user is already logged in
            function checkAuth() {
                const stored = localStorage.getItem('smartpas_user');
                if (stored) {
                    currentUser = JSON.parse(stored);
                    updateUIForUser(currentUser);
                } else {
                    showAuthModal('login');
                }
            }

            // Login handler
            async function login(username, password) {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await response.json();
                
                if (data.success) {
                    currentUser = {
                        username: data.username,
                        role: data.role,
                        class: data.class || null
                    };
                    localStorage.setItem('smartpas_user', JSON.stringify(currentUser));
                    updateUIForUser(currentUser);
                    hideAuthModal();
                } else {
                    showError('Username atau password salah!');
                }
            }

            // Logout handler
            async function logout() {
                await fetch('/api/logout', { method: 'POST' });
                localStorage.removeItem('smartpas_user');
                currentUser = null;
                showAuthModal('login');
                document.getElementById('appContent').classList.add('hidden');
                document.getElementById('authModal').classList.remove('hidden');
            }

            // Update UI based on user role
            function updateUIForUser(user) {
                if (user.role === 'admin') {
                    document.getElementById('pageTitle').textContent = 'SMART PAS - Dashboard Admin';
                    document.getElementById('pageSubtitle').textContent = 'Selamat datang, Admin';
                    document.getElementById('userRoleBtn').textContent = 'Mode Siswa';
                    document.getElementById('adminBtn').classList.remove('hidden');
                    renderAdminQuestions();
                    renderAdminStudents();
                } else {
                    document.getElementById('pageTitle').textContent = 'SMART PAS';
                    document.getElementById('pageSubtitle').textContent = 'Sistem Penilaian Akhir Semester Interaktif (PID)';
                    document.getElementById('userRoleBtn').textContent = 'Dashboard Guru (Admin)';
                    document.getElementById('adminBtn').classList.add('hidden');
                    // Show student exam interface
                    document.getElementById('studentWelcome').classList.add('hidden');
                    document.getElementById('studentExamPanel').classList.remove('hidden');
                    document.getElementById('totalNum').textContent = questions.length;
                    currentIndex = 0;
                    score = 0;
                    loadQuestion();
                    startTimer();
                }
            }

            // Show auth modal
            function showAuthModal(type) {
                document.getElementById('authModal').classList.remove('hidden');
                document.getElementById('authModal').classList.add('flex');
                document.getElementById('appContent').classList.add('hidden');
                
                if (type === 'login') {
                    document.getElementById('modalTitle').textContent = 'Login SMART PAS';
                    document.getElementById('authUsername').value = '';
                    document.getElementById('authPassword').value = '';
                    document.getElementById('modalFooter').classList.add('hidden');
                    document.getElementById('authSubmitBtn').onclick = () => login(
                        document.getElementById('authUsername').value,
                        document.getElementById('authPassword').value
                    );
                    document.getElementById('toggleLink').onclick = () => {
                        document.getElementById('modalFooter').classList.remove('hidden');
                        document.getElementById('toggleLink').textContent = 'Sudah punya akun? Login di sini';
                        document.getElementById('authForm').onsubmit = null;
                    };
                } else {
                    document.getElementById('modalTitle').textContent = 'Daftar Akun Baru';
                    document.getElementById('authUsername').value = '';
                    document.getElementById('authPassword').value = '';
                    document.getElementById('modalFooter').classList.remove('hidden');
                    document.getElementById('toggleLink').textContent = 'Sudah punya akun? Login di sini';
                    document.getElementById('authForm').onsubmit = null;
                }
            }

            // Hide auth modal
            function hideAuthModal() {
                document.getElementById('authModal').classList.add('hidden');
                document.getElementById('authModal').classList.remove('flex');
                document.getElementById('appContent').classList.remove('hidden');
            }

            // Show error message
            function showError(msg) {
                document.getElementById('errorMsg').classList.remove('hidden');
                document.getElementById('errorMsg').textContent = msg;
                setTimeout(() => document.getElementById('errorMsg').classList.add('hidden'), 3000);
            }

            // ===== APPLICATION DATA =====
            
            // Mock questions data
            let questions = [
                { id: 1, text: "Berapakah hasil dari 12 x 12?", options: ["120", "144", "154"], answer: 1 },
                { id: 2, text: "Apa ibukota negara Indonesia?", options: ["Bandung", "Jakarta", "Medan"], answer: 1 },
                { id: 3, text: "Rumus luas lingkaran dengan jari-jari r adalah...", options: ["2 * pi * r", "pi * r^2", "4/3 * pi * r^3"], answer: 1 },
                { id: 4, text: "Planet terdekat dengan matahari adalah...", options: ["Venus", "Mars", "Merkurius"], answer: 2 },
                { id: 5, text: "Siapakah penemu mesin lampu pijar?", options: ["Nikola Tesla", "Albert Einstein", "Thomas Edison"], answer: 2 }
            ];

            // Mock students data
            let students = [
                { id: 1, name: "Budi Santoso", class: "X IPA 1", status: "Selesai", score: 100 },
                { id: 2, name: "Siti Aminah", class: "X IPA 1", status: "Selesai", score: 80 },
                { id: 3, name: "Ahmad Dani", class: "X IPA 2", status: "Belum", score: "-" }
            ];

            // Current exam state
            let currentIndex = 0;
            let score = 0;
            let timeLeft = 60;
            let timerId = null;

            // ===== NAVIGATION FUNCTIONS =====

            function startStudentExam() {
                const name = document.getElementById('studentName').value.trim();
                if(!name) {
                    alert('Silakan masukkan nama lengkap Anda terlebih dahulu!');
                    return;
                }
                // Store student name
                localStorage.setItem('current_student_name', name);
                currentStudent = name;
                document.getElementById('studentWelcome').classList.add('hidden');
                document.getElementById('studentExamPanel').classList.remove('hidden');
                document.getElementById('studentDisplay').textContent = 'Siswa: ' + name;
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
                            <input type="radio" name="examOption" value="${idx}" class="mr-3"> ${String.fromCharCode(65 + idx)}. ${opt}
                        </label>
                    `;
                });

                document.getElementById('prevBtn').disabled = currentIndex === 0;
                document.getElementById('nextBtn').textContent = currentIndex === questions.length - 1 ? 'Selesai' : 'Berikutnya';
            }

            function startTimer() {
                timeLeft = 60;
                if(timerId) clearInterval(timerId);
                timerId = setInterval(() => {
                    timeLeft--;
                    document.getElementById('timer').textContent = `00:${timeLeft < 10 ? '0' : ''}${timeLeft}`;
                    if(timeLeft <= 0) {
                        clearInterval(timerId);
                        nextQuestion();
                    }
                }, 1000);
            }

            function prevQuestion() {
                if(currentIndex > 0) {
                    currentIndex--;
                    loadQuestion();
                    startTimer();
                }
            }

            function nextQuestion() {
                // Check selected answer
                const selected = document.querySelector('input[name="examOption"]:checked');
                if(selected && parseInt(selected.value) === questions[currentIndex].answer) {
                    score += (100 / questions.length);
                }

                if(currentIndex < questions.length - 1) {
                    currentIndex++;
                    loadQuestion();
                    startTimer();
                } else {
                    clearInterval(timerId);
                    document.getElementById('studentExamPanel').classList.add('hidden');
                    document.getElementById('studentResultPanel').classList.remove('hidden');
                    const finalScore = Math.round(score);
                    document.getElementById('finalScoreDisplay').textContent = `Nilai Akhir: ${finalScore}`;
                    
                    // Record student result
                    const studentName = localStorage.getItem('current_student_name') || 'Anonim';
                    fetch('/api/record-result', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ studentName, score: finalScore })
                    });
                }
            }

            function switchRole(role) {
                if (role === 'student') {
                    document.getElementById('studentView').classList.remove('hidden');
                    document.getElementById('adminView').classList.add('hidden');
                    // Reset to student mode
                    showAuthModal('login');
                } else if (role === 'admin') {
                    showAuthModal('login');
                }
            }

            // ===== ADMIN FUNCTIONS =====

            function renderAdminQuestions() {
                const list = document.getElementById('adminQuestionList');
                list.innerHTML = '';
                questions.forEach((q, idx) => {
                    list.innerHTML += `
                        <div class="p-4 border rounded-xl bg-slate-50 flex justify-between items-center">
                            <div>
                                <span class="font-bold text-indigo-600 mr-2">Soal ${idx + 1}:</span>
                                <span class="text-slate-700">${q.text}</span>
                            </div>
                            <button onclick="deleteQuestion(${q.id})" class="text-rose-500 text-sm font-medium hover:underline">Hapus</button>
                        </div>
                    `;
                });
                document.getElementById('statQuestions').textContent = questions.length;
            }

            function renderAdminStudents() {
                const tbody = document.getElementById('studentTableBody');
                tbody.innerHTML = '';
                students.forEach(s => {
                    tbody.innerHTML += `
                        <tr class="border-b hover:bg-slate-50">
                            <td class="p-3 font-medium text-slate-800">${s.name}</td>
                            <td class="p-3 text-slate-600">${s.class}</td>
                            <td class="p-3"><span class="px-2 py-1 text-xs rounded-full ${s.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${s.status}</span></td>
                            <td class="p-3 font-bold text-indigo-600">${s.score}</td>
                            <td class="p-3"><button onclick="viewStudentDetail('${s.name}')" class="text-xs px-3 py-1 bg-slate-100 rounded hover:bg-slate-200">Detail</button></td>
                        </tr>
                    `;
                });
                document.getElementById('statStudents').textContent = students.length;
            }

            function openAddQuestionModal() {
                document.getElementById('questionModal').classList.remove('hidden');
            }

            function closeModal() {
                document.getElementById('questionModal').classList.add('hidden');
            }

            function saveNewQuestion() {
                const text = document.getElementById('newQuestionText').value;
                const optA = document.getElementById('optA').value;
                const optB = document.getElementById('optB').value;
                const optC = document.getElementById('optC').value;
                const ans = parseInt(document.getElementById('correctOpt').value);

                if(!text || !optA || !optB) {
                    alert('Mohon lengkapi teks soal dan minimal 2 pilihan jawaban!');
                    return;
                }

                questions.push({
                    id: questions.length + 1,
                    text: text,
                    options: [optA, optB, optC].filter(Boolean),
                    answer: ans
                });

                closeModal();
                renderAdminQuestions();
                alert('Soal berhasil ditambahkan!');
            }

            function deleteQuestion(id) {
                questions = questions.filter(q => q.id !== id);
                renderAdminQuestions();
            }

            function addNewStudent() {
                const name = prompt("Masukkan nama murid baru:");
                if(name) {
                    const cls = prompt("Masukkan kelas (misal: X IPA 1):") || "X Umum";
                    students.push({ id: students.length + 1, name: name, class: cls, status: "Belum", score: "-" });
                    renderAdminStudents();
                }
            }

            function uploadMaterial() {
                alert('Fitur upload dokumen PDF/DOCX materi ajar aktif.');
            }

            function viewStudentDetail(name) {
                const student = students.find(s => s.name === name);
                if(student) {
                    alert(`Detail Nilai:\nNama: ${student.name}\nKelas: ${student.class}\nStatus: ${student.status}\nNilai: ${student.score}`);
                }
            }

            function switchTab(tab) {
                ['Questions', 'Students', 'Materials'].forEach(t => {
                    document.getElementById('tab' + t).classList.add('hidden');
                    document.getElementById('tabBtn' + t).className = "px-4 py-2 rounded-lg font-medium bg-white text-slate-600 border hover:bg-slate-50";
                });
                document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.remove('hidden');
                document.getElementById('tabBtn' + tab.charAt(0).toUpperCase() + tab.slice(1)).className = "px-4 py-2 rounded-lg font-medium btn-pastel-primary";
            }

            // Initialize on load
            document.addEventListener('DOMContentLoaded', () => {
                checkAuth();
            });
        </script>
    </div>
</body>
</html>'''

html_json = json.dumps(html_content)

# Generate worker code
worker_lines = []
worker_lines.append("import { Hono } from 'hono'")
worker_lines.append("")
worker_lines.append("const app = new Hono()")
worker_lines.append("")
worker_lines.append("htmlPage = '''{}'''".format(html_json))
worker_lines.append("")
worker_lines.append("# User database - only admin can modify passwords")
worker_lines.append("users = {")
worker_lines.append("    'guru': { 'password': 'admin123', 'role': 'admin' },")
worker_lines.append("    'siswa': { 'password': 'siswa123', 'role': 'student', 'class': 'X IPA 1' }")
worker_lines.append("}")
worker_lines.append("")
worker_lines.append("# Health check endpoint")
worker_lines.append("app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))")
worker_lines.append("")
worker_lines.append("# Authentication endpoints")
worker_lines.append("app.post('/api/login', async (c) => {")
worker_lines.append("    body = await c.json()")
worker_lines.append("    username = body.get('username', '')")
worker_lines.append("    password = body.get('password', '')")
worker_lines.append("    if username in users and users[username]['password'] == password:")
worker_lines.append("        role = users[username]['role']")
worker_lines.append("        return c.json({ success: True, username: username, role: role, class: users[username].get('class', '') })")
worker_lines.append("    else:")
worker_lines.append("        return c.json({ success: False, error: 'Invalid credentials' }, 401)")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("app.post('/api/logout', (c) => {")
worker_lines.append("    return c.json({ success: True })")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("# Check authentication status")
worker_lines.append("app.get('/api/check-auth', (c) => {")
worker_lines.append("    return c.json({ authenticated: True, role: 'admin' })")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("# Admin-only password reset endpoint")
worker_lines.append("app.post('/api/reset-password', async (c) => {")
worker_lines.append("    body = await c.json()")
worker_lines.append("    current_user = body.get('current_user', '')")
worker_lines.append("    new_password = body.get('new_password', '')")
worker_lines.append("    # Only admin can reset passwords")
worker_lines.append("    if users.get(current_user, {}).get('role') != 'admin':")
worker_lines.append("        return c.json({ success: False, error: 'Unauthorized' }, 403)")
worker_lines.append("    target_user = body.get('target_user', '')")
worker_lines.append("    if target_user in users:")
worker_lines.append("        users[target_user]['password'] = new_password")
worker_lines.append("        return c.json({ success: True, message: 'Password for {} reset successfully'.format(target_user) })")
worker_lines.append("    else:")
worker_lines.append("        return c.json({ success: False, error: 'User not found' }, 404)")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("# Record exam results")
worker_lines.append("app.post('/api/record-result', (c) => {")
worker_lines.append("    body = await c.json()")
worker_lines.append("    console.log('Result recorded:', body)")
worker_lines.append("    return c.json({ success: True, message: 'Nilai tercatat' })")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("# Questions API")
worker_lines.append("app.get('/api/questions', (c) => {")
worker_lines.append("    return c.json({ questions: questions })")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("# Students API")
worker_lines.append("app.get('/api/students', (c) => {")
worker_lines.append("    return c.json({ students: students })")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("app.post('/api/students', (c) => {")
worker_lines.append("    body = await c.json()")
worker_lines.append("    name = body.get('name', '')")
worker_lines.append("    cls = body.get('class', 'X Umum')")
worker_lines.append("    students.push({ id: len(students) + 1, name: name, class: cls, status: 'Belum', score: '-' })")
worker_lines.append("    return c.json({ success: True, student: students[-1] })")
worker_lines.append("})")
worker_lines.append("")
worker_lines.append("# Serve the HTML frontend")
worker_lines.append("app.get('*', (c) => c.html(htmlPage))")
worker_lines.append("")
worker_lines.append("export default app")

worker_code = '\n'.join(worker_lines)

with open("src/worker.ts", "w") as f:
    f.write(worker_code)

print("Worker with auth system generated successfully via Python script!")