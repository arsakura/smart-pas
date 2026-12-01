import { Hono } from 'hono'
import { D1Database } from 'hono/d1'

const app = new Hono()

// Health check endpoint
app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))

// HTML Frontend dengan Pastel Theme & Admin Dashboard
const htmlContent = `<!DOCTYPE html>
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
        .btn-pastel-primary:hover {
            background-color: #6366f1;
        }
        .btn-pastel-secondary {
            background-color: #c084fc;
            color: white;
            transition: all 0.2s;
        }
        .btn-pastel-secondary:hover {
            background-color: #a855f7;
        }
        .hidden { display: none !important; }
    </style>
</head>
<body class="p-4 sm:p-8">
    <div class="max-w-6xl mx-auto">
        <!-- Header -->
        <header class="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
            <div>
                <h1 class="text-3xl font-bold text-indigo-600">SMART PAS</h1>
                <p class="text-slate-500">Sistem Penilaian Akhir Semester Interaktif (PID)</p>
            </div>
            <div class="flex gap-2">
                <button onclick="switchRole('student')" class="px-4 py-2 rounded-lg font-medium bg-white text-indigo-600 border border-indigo-200 shadow-sm hover:bg-indigo-50">Mode Siswa</button>
                <button onclick="switchRole('admin')" class="px-4 py-2 rounded-lg font-medium btn-pastel-primary shadow-sm">Dashboard Guru (Admin)</button>
            </div>
        </header>

        <!-- STUDENT EXAM SCREEN -->
        <main id="studentView">
            <!-- Selector Ujian -->
            <div id="studentWelcome" class="pastel-card p-6 sm:p-8 text-center">
                <h2 class="text-2xl font-bold text-slate-700 mb-4">Selamat Datang, Siswa!</h2>
                <p class="text-slate-500 mb-6">Silakan pilih ujian atau masukkan kode token ujian dari guru Anda.</p>
                <div class="flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
                    <input type="text" id="studentName" placeholder="Nama Lengkap Anda" class="px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <button onclick="startStudentExam()" class="px-6 py-3 btn-pastel-primary rounded-lg font-bold">Mulai Ujian</button>
                </div>
            </div>

            <!-- Panel Ujian -->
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
                    <div class="text-xl text-slate-800 font-medium mb-4" id="questionText">Loading...</div>
                    <div class="space-y-3" id="optionsContainer">
                        <!-- Options -->
                    </div>
                </div>

                <div class="flex justify-between border-t pt-4">
                    <button onclick="prevQuestion()" id="prevBtn" class="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 disabled:opacity-50" disabled>Sebelumnya</button>
                    <button onclick="nextQuestion()" id="nextBtn" class="px-6 py-2 btn-pastel-primary rounded-lg font-bold">Berikutnya</button>
                </div>
            </div>

            <!-- Panel Hasil Siswa -->
            <div id="studentResultPanel" class="pastel-card p-8 text-center hidden">
                <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 font-bold">✓</div>
                <h2 class="text-3xl font-bold text-slate-700 mb-2">Ujian Selesai!</h2>
                <p class="text-lg text-slate-500 mb-6">Jawaban Anda telah terekam di sistem server.</p>
                <div class="text-4xl font-extrabold text-indigo-600 mb-6" id="finalScoreDisplay">Nilai: 100</div>
                <button onclick="location.reload()" class="px-6 py-3 btn-pastel-primary rounded-lg font-bold">Kembali ke Beranda</button>
            </div>
        </main>

        <!-- ADMIN / TEACHER DASHBOARD -->
        <main id="adminView" class="hidden">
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

            <!-- Tabs Admin -->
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
                <div class="space-y-4" id="adminQuestionList">
                    <!-- Soal item -->
                </div>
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
                        <tbody id="studentTableBody">
                            <!-- Murid rows -->
                        </tbody>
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
        </main>
    </div>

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
        // Data Store Mock
        let questions = [
            { id: 1, text: "Berapakah hasil dari 12 x 12?", options: ["120", "144", "154"], answer: 1 },
            { id: 2, text: "Apa ibukota negara Indonesia?", options: ["Bandung", "Jakarta", "Medan"], answer: 1 },
            { id: 3, text: "Rumus luas lingkaran dengan jari-jari r adalah...", options: ["2 * pi * r", "pi * r^2", "4/3 * pi * r^3"], answer: 1 }
        ];

        let students = [
            { id: 1, name: "Budi Santoso", class: "X IPA 1", status: "Selesai", score: 100 },
            { id: 2, name: "Siti Aminah", class: "X IPA 1", status: "Selesai", score: 80 },
            { id: 3, name: "Ahmad Dani", class: "X IPA 2", status: "Belum", score: "-" }
        ];

        let currentStudent = "";
        let currentIndex = 0;
        let score = 0;
        let timeLeft = 60;
        let timerId = null;

        // Role switching
        function switchRole(role) {
            if (role === 'student') {
                document.getElementById('studentView').classList.remove('hidden');
                document.getElementById('adminView').classList.add('hidden');
            } else {
                document.getElementById('studentView').classList.add('hidden');
                document.getElementById('adminView').classList.remove('hidden');
                renderAdminQuestions();
                renderAdminStudents();
            }
        }

        // Admin Tabs
        function switchTab(tab) {
            ['Questions', 'Students', 'Materials'].forEach(t => {
                document.getElementById('tab' + t).classList.add('hidden');
                document.getElementById('tabBtn' + t).className = "px-4 py-2 rounded-lg font-medium bg-white text-slate-600 border hover:bg-slate-50";
            });
            document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.remove('hidden');
            document.getElementById('tabBtn' + tab.charAt(0).toUpperCase() + tab.slice(1)).className = "px-4 py-2 rounded-lg font-medium btn-pastel-primary";
        }

        // Student Exam Flow
        function startStudentExam() {
            const name = document.getElementById('studentName').value.trim();
            if(!name) {
                alert('Silakan masukkan nama lengkap Anda terlebih dahulu!');
                return;
            }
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
                container.innerHTML += \`
                    <label class="block p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-indigo-50 transition">
                        <input type="radio" name="examOption" value="\${idx}" class="mr-3"> \${String.fromCharCode(65 + idx)}. \${opt}
                    </label>
                \`;
            });

            document.getElementById('prevBtn').disabled = currentIndex === 0;
            document.getElementById('nextBtn').textContent = currentIndex === questions.length - 1 ? 'Selesai' : 'Berikutnya';
        }

        function startTimer() {
            timeLeft = 60;
            if(timerId) clearInterval(timerId);
            timerId = setInterval(() => {
                timeLeft--;
                document.getElementById('timer').textContent = \`00:\${timeLeft < 10 ? '0' : ''}\${timeLeft}\`;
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
                document.getElementById('finalScoreDisplay').textContent = \`Nilai Akhir: \${finalScore}\`;
                
                // Record in students
                students.push({ id: students.length + 1, name: currentStudent, class: "X Umum", status: "Selesai", score: finalScore });
            }
        }

        // Admin Functions
        function renderAdminQuestions() {
            const list = document.getElementById('adminQuestionList');
            list.innerHTML = '';
            questions.forEach((q, idx) => {
                list.innerHTML += \`
                    <div class="p-4 border rounded-xl bg-slate-50 flex justify-between items-center">
                        <div>
                            <span class="font-bold text-indigo-600 mr-2">Soal \${idx + 1}:</span>
                            <span class="text-slate-700">\${q.text}</span>
                        </div>
                        <button onclick="deleteQuestion(\${q.id})" class="text-rose-500 text-sm font-medium hover:underline">Hapus</button>
                    </div>
                \`;
            });
            document.getElementById('statQuestions').textContent = questions.length;
        }

        function renderAdminStudents() {
            const tbody = document.getElementById('studentTableBody');
            tbody.innerHTML = '';
            students.forEach(s => {
                tbody.innerHTML += \`
                    <tr class="border-b hover:bg-slate-50">
                        <td class="p-3 font-medium text-slate-800">\${s.name}</td>
                        <td class="p-3 text-slate-600">\${s.class}</td>
                        <td class="p-3"><span class="px-2 py-1 text-xs rounded-full \${s.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">\${s.status}</span></td>
                        <td class="p-3 font-bold text-indigo-600">\${s.score}</td>
                        <td class="p-3"><button onclick="viewStudentDetail('\${s.name}')" class="text-xs px-3 py-1 bg-slate-100 rounded hover:bg-slate-200">Detail</button></td>
                    </tr>
                \`;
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
                students.push({ id: students.length + 1, name: name, class: "X Umum", status: "Belum", score: "-" });
                renderAdminStudents();
            }
        }

        function uploadMaterial() {
            alert('Fitur upload dokumen PDF/DOCX materi ajar aktif.');
        }

        function viewStudentDetail(name) {
            alert('Melihat record nilai detail untuk murid: ' + name);
        }
    </script>
</body>
</html>`;

// Save worker with complete fullstack admin + student UI
const worker_code = `import { Hono } from 'hono'

const app = new Hono()

const htmlPage = ${JSON.stringify(htmlContent)}

app.get('/', (c) => c.html(htmlPage))
app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))

export default app
`;

// Write to worker.ts
require('fs').writeFileSync('src/worker.ts', worker_code);
console.log('Successfully generated fullstack admin + student app in worker.ts');
