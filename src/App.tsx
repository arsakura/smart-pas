import React, { useState, useEffect, useRef } from 'react'
import {Loader, XMark, Check, Play, Pause, Timer, Cog, Trash, Plus, Minus, Clock, Info, Lightbulb, Clipboard} from 'lucide-react'

export default function App() {
  const [schoolName, setSchoolName] = useState('')
  const [subject, setSubject] = useState('')
  const [grade, setGrade] = useState('')
  const [semester, setSemester] = useState('Ganjil')
  const [teacherName, setTeacherName] = useState('')
  const [timerMin, setTimerMin] = useState(1)
  const [timerSec, setTimerSec] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [questions, setQuestions] = useState([])
  const [examActive, setExamActive] = useState(false)
  const [showTimerControls, setShowTimerControls] = useState(false)
  const [volume, setVolume] = useState(0.5)

  const timerRef = useRef<number | null>(null)
  const audioCtx = useRef<AudioContext | null>(null)
  const isAudioEnabled = useRef(true)

  // Update display timer
  const updateTimer = () => {
    const mins = String(Math.max(0, timerMin)).padStart(2, '0')
    const secs = String(Math.max(0, timerSec)).padStart(2, '0')
    return `${mins}:${secs}`
  }

  // Countdown logic
  useEffect(() => {
    if (!examActive || currentQuestion >= questions.length) return
    
    timerRef.current = window.setInterval(() => {
      setTimerSec(prev => {
        const newSec = prev - 1
        if (newSec <= 0) {
          // Auto advance to next question
          if (currentQuestion + 1 < questions.length) {
            setCurrentQuestion(prev => prev + 1)
            setTimerMin(1)
            setTimerSec(0)
          } else {
            // Exam finished
            setExamActive(false)
            clearInterval(timerRef.current!)
          }
          return 0
        }
        return newSec
      })
    }, 1000)

    return () => clearInterval(timerRef.current!)
  }, [examActive, currentQuestion, questions.length])

  // Timer warning colors based on remaining time
  const getTimerStyle = () => {
    const totalSec = timerMin * 60 + timerSec
    if (totalSec <= 3) return 'text-red-600 animate-pulse'
    if (totalSec <= 10) return 'text-amber-600'
    return 'text-slate-600'
  }

  // Load audio context once
  useEffect(() => {
    audioCtx.current = new AudioContext()
  }, [])

  // Play alert sound
  const playAlert = async (frequency: number, duration: number) => {
    if (!isAudioEnabled.current) return
    try {
      const oscillator = audioCtx.current?.createOscillator()
      const gainNode = audioCtx.current?.createGain()
      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.current?.destination)
      gainNode.gain.value = volume
      oscillator.frequency.value = frequency
      oscillator.type = 'sine'
      oscillator.start()
      oscillator.stop(audioCtx.current.currentTime + duration)
    } catch (e) {
      console.warn('Audio failed:', e)
    }
  }

  // Start exam
  const startExam = () => {
    setExamActive(true)
    setCurrentQuestion(0)
    setTimerMin(1)
    setTimerSec(0)
    // Start with first question's timer
    const firstQ = questions[0]
    if (firstQ && firstQ.customDuration) {
      setTimerMin(firstQ.customDuration.minutes || 1)
      setTimerSec(firstQ.customDuration.seconds || 0)
    }
  }

  // Manual next question
  const nextQuestion = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(prev => prev + 1)
      setTimerMin(1)
      setTimerSec(0)
    }
  }

  // Manual previous question
  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1)
      setTimerMin(1)
      setTimerSec(0)
    }
  }

  // Add time
  const addTime = (minutes: number) => {
    setTimerMin(prev => prev + minutes)
  }

  // Reset exam
  const resetExam = () => {
    setExamActive(false)
    setCurrentQuestion(0)
    setQuestions([])
    setTimerMin(1)
    setTimerSec(0)
  }

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    // Process document and extract questions
    // This will be integrated with the backend
    const text = await file.text()
    // TODO: Implement document parsing logic
    alert('Dokumen diunggah. Logika parsing akan diterapkan di backend.')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header with identity info */}
      <header className="bg-slate-900 text-white py-4 px-6 shadow">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">SMART PAS</h1>
            <span className="text-sm opacity-80">Pendidikan</span>
          </div>
          <div>
            <span className="text-sm opacity-80">Sekolah: {schoolName || '—'}</span>
            <span className="text-sm opacity-80">/ {subject || '—'}</span>
            <span className="text-sm opacity-80">Kelas: {grade || '—'}</span>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="flex-1 max-w-6xl mx-auto p-6 overflow-x-hidden">
        
        {/* Exam Controls (Teacher) */}
        {examActive && (
          <div className="mb-6 p-4 bg-white rounded-xl shadow-md">
            <h2 className="text-lg font-medium mb-4">Panel Kontrol Guru</h2>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={startExam} 
                className="flex-1 py-2 px-4 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                disabled={currentQuestion >= questions.length}
              >
                MULAI UJIAN
              </button>
              <button 
                onClick={nextQuestion} 
                className="flex-1 py-2 px-4 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                disabled={currentQuestion >= questions.length - 1}
              >
                SOAL BERIKUTNYA
              </button>
              <button 
                onClick={prevQuestion} 
                className="flex-1 py-2 px-4 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
                disabled={currentQuestion <= 0}
              >
                SOAL SEBELUMNYA
              </button>
              <button 
                onClick={resetExam} 
                className="flex-1 py-2 px-4 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                RESET UJIAN
              </button>
            </div>
            
            {/* Timer display */}
            <div className="mt-4 text-center">
              <div className={`text-4xl font-extrabold ${getTimerStyle()}`} 
                   style={{ fontSize: '64px', lineHeight: '72px' }}>
                {updateTimer()}
              </div>
              <p className="mt-2 text-sm opacity-70">Waktu tersisa</p>
            </div>
            
            {/* Timer control buttons */}
            {showTimerControls && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button onClick={() => setTimerMin(prev => prev + 1)} className="py-1 px-2 bg-green-100 text-green-80 rounded">+1m</button>
                <button onClick={() => setTimerSec(prev => prev + 10)} className="py-1 px-2 bg-green-100 text-green-80 rounded">+10s</button>
                <button onClick={() => setTimerMin(prev => Math.max(0, prev - 1))} className="py-1 px-2 bg-red-100 text-red-80 rounded">-1m</button>
              </div>
            )}
          </div>
        )}

        {/* Exam Interface */}
        {examActive && currentQuestion < questions.length && (
          <div className="prose lg:prose-2xl max-w-none">
            {/* Question number */}
            <div className="mb-6 text-center">
              <p className="text-sm opacity-60">Soal {currentQuestion + 1} dari {questions.length}</p>
              <p className="text-xl font-medium mt-2">#{currentQuestion + 1}</p>
            </div>

            {/* Question content with timer overlay */}
            <div className="relative bg-white rounded-xl p-6 shadow-xl min-h-[calc(100vh-200px)] overflow-hidden">
              
              {/* Timer bar at top */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-amber-500 to-green-500 opacity-75" 
                   style={{ width: `${(timerSec + timerMin * 60 > 0 ? (timerSec + timerMin * 60) / 120 : 0) * 100}%` }}></div>

              {/* Question content */}
              <h2 className="text-4xl font-extrabold text-slate-900 leading-relaxed mb-6">{questions[currentQuestion].text}</h2>
              
              {/* Image if present */}
              {questions[currentQuestion].image && (
                <img 
                  src={questions[currentQuestion].image} 
                  alt={questions[currentQuestion].imageAlt} 
                  className="mt-4 max-w-full rounded border border-slate-200"
                  style={{ imageRendering: 'optimizeQuality' }}
                />)
              }

              {/* Timer floating badge */}
              <div className="absolute top-4 right-4 bg-red-500 text-white text-xl rounded-full px-3 py-1 shadow-xl animate-pulse">
                {updateTimer()}
              </div>

            </div>

          </div>
        )}

        {/* End of exam page */}
        {currentQuestion >= questions.length && examActive && (
          <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100">
            <h2 className="text-5xl font-bold text-slate-900 mb-4">Ujian Selesai</h2>
            <p className="text-xl text-slate-600 mb-8">Terima kasih telah mengikuti ujian.</p>
            <button 
              onClick={resetExam} 
              className="py-3 px-8 bg-indigo-600 text-white rounded text-lg hover:bg-indigo-700"
            >
              Ulangi Ujian
            </button>
          </div>
        )}

        {/* Before exam - setup page */}
        {!examActive && questions.length === 0 && (
          <div className="flex-1 items-center justify-center bg-slate-100 min-h-screen">
            <div className="bg-white rounded-2xl p-8 shadow-xl max-w-md w-full">
              <h2 className="text-3xl font-bold text-slate-900 mb-6">SMART PAS</h2>
              <p className="text-slate-600 text-base mb-8">Sistem Penilaian Akhir Semester Interaktif</p>
              
              {/* School info form */}
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nama Sekolah</label>
                  <input 
                    value={schoolName} 
                    onChange={(e) => setSchoolName(e.target.value)} 
                    className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Mata Pelajaran</label>
                  <input 
                    value={subject} 
                    onChange={(e) => setSubject(e.target.value)} 
                    className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kelas/Fase</label>
                  <input 
                    value={grade} 
                    onChange={(e) => setGrade(e.target.value)} 
                    className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tahun Pelajaran</label>
                  <input 
                    value={teacherName} 
                    onChange={(e) => setTeacherName(e.target.value)} 
                    className="w-full px-4 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </form>

              {/* Upload document section */}
              <div className="mt-8 p-6 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <h3 className="text-lg font-medium mb-3">Unggah Dokumen Soal</h3>
                <p className="text-slate-500 text-sm mb-4">Format terima: PDF, DOCX, DOC, PPTX, TXT, JPG, PNG</p>
                <input 
                  type="file" 
                  accept=".pdf,.docx,.doc,.pptx,.txt,.jpg,.jpeg,.png"
                  onChange={(e) => e.target.files[0] && handleFileUpload(e.target.files[0])}
                  className="w-full px-4 py-2 bg-slate-200 rounded cursor-pointer"
                />
                <p className="text-xs text-slate-400 mt-2">Atau buat soal manually</p>
                <button 
                  onClick={() => alert('Fitur penamaan soal manual akan tersedia setelah upload')}
                  className="text-sm text-indigo-600 underline mt-3 block"
                >
                    Buat soal manually
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-sm text-white py-3 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-center">SMART PAS - Interactive Digital Assessment System</p>
        </div>
      </footer>
    </div>
  )
}
