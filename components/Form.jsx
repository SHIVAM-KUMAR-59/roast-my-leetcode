'use client'
import { useState, useEffect, useRef } from 'react'
import {
  X,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Loader2,
  Flame,
  Share2,
  Camera,
  MessageCircle,
  Copy,
  Download,
  Linkedin,
  Link,
  Database,
  Brain,
  Zap,
  Sparkles,
  Code,
} from 'lucide-react'
import Footer from './Footer'

// Enhanced Progressive Loading Component
const ProgressiveLoading = ({ isVisible, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [particles, setParticles] = useState([])
  const canvasRef = useRef(null)

  const loadingSteps = [
    {
      icon: Database,
      title: 'Fetching LeetCode Data',
      subtitle: 'Analyzing your coding profile...',
      duration: 2000,
      progressEnd: 35,
      message: '📊 Scanning your LeetCode shame...',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Brain,
      title: 'AI Processing',
      subtitle: 'Crafting the perfect roast...',
      duration: 2500,
      progressEnd: 80,
      message: '🧠 AI is judging your code choices...',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Zap,
      title: 'Finalizing Roast',
      subtitle: 'Adding the brutal finishing touches...',
      duration: 1000,
      progressEnd: 100,
      message: '🔥 Preparing maximum damage...',
      color: 'from-orange-500 to-red-500',
    },
  ]

  // Particle animation effect
  useEffect(() => {
    if (!isVisible) return

    const generateParticles = () => {
      const newParticles = []
      for (let i = 0; i < 20; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 400,
          y: Math.random() * 300,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 2,
          speedY: (Math.random() - 0.5) * 2,
          opacity: Math.random() * 0.5 + 0.2,
        })
      }
      setParticles(newParticles)
    }

    generateParticles()

    const animateParticles = () => {
      setParticles((prev) =>
        prev.map((particle) => ({
          ...particle,
          x: (particle.x + particle.speedX + 400) % 400,
          y: (particle.y + particle.speedY + 300) % 300,
          opacity: Math.sin(Date.now() * 0.001 + particle.id) * 0.3 + 0.4,
        })),
      )
    }

    const particleInterval = setInterval(animateParticles, 50)
    return () => clearInterval(particleInterval)
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) {
      setCurrentStep(0)
      setProgress(0)
      return
    }

    let stepIndex = 0
    let intervalId

    const runStep = () => {
      if (stepIndex >= loadingSteps.length) {
        setTimeout(() => {
          onComplete?.()
        }, 500)
        return
      }

      const step = loadingSteps[stepIndex]
      const startProgress =
        stepIndex === 0 ? 0 : loadingSteps[stepIndex - 1].progressEnd
      const stepDuration = step.duration
      const progressRange = step.progressEnd - startProgress

      setCurrentStep(stepIndex)
      let stepElapsed = 0

      intervalId = setInterval(() => {
        stepElapsed += 50
        const stepProgress = Math.min(stepElapsed / stepDuration, 1)
        const currentProgress = startProgress + progressRange * stepProgress
        setProgress(Math.round(currentProgress))

        if (stepElapsed >= stepDuration) {
          clearInterval(intervalId)
          stepIndex++
          setTimeout(runStep, 200)
        }
      }, 50)
    }

    runStep()

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [isVisible, onComplete])

  if (!isVisible) return null

  const currentStepData = loadingSteps[currentStep] || loadingSteps[0]
  const IconComponent = currentStepData.icon

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center">
      <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-8 text-center max-w-md w-full mx-4 relative overflow-hidden">
        {/* Animated Background Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                opacity: particle.opacity,
                transform: `scale(${particle.size})`,
              }}
            />
          ))}
        </div>

        {/* Animated Background Gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${currentStepData.color} opacity-10 animate-pulse`}
        />

        {/* Main Content */}
        <div className="relative z-10">
          {/* Enhanced Animated Icon */}
          <div className="relative mb-8">
            <div
              className={`w-20 h-20 bg-gradient-to-br ${currentStepData.color} opacity-20 rounded-full flex items-center justify-center mx-auto relative overflow-hidden`}
            >
              {/* Rotating ring */}
              <div className="absolute inset-0 border-2 border-transparent border-t-white/30 rounded-full animate-spin" />
              <div
                className="absolute inset-2 border border-transparent border-t-white/20 rounded-full animate-spin"
                style={{
                  animationDirection: 'reverse',
                  animationDuration: '3s',
                }}
              />

              <IconComponent
                size={36}
                className={`text-white z-10 ${
                  currentStep === 1
                    ? 'animate-pulse'
                    : currentStep === 2
                    ? 'animate-bounce'
                    : 'animate-spin'
                }`}
              />
            </div>

            {/* Success checkmark overlay */}
            {progress === 100 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center animate-ping">
                  <CheckCircle
                    size={36}
                    className="text-green-400 animate-bounce"
                  />
                </div>
              </div>
            )}

            {/* Sparkle effects */}
            <div className="absolute -top-2 -right-2">
              <Sparkles size={16} className="text-yellow-400 animate-pulse" />
            </div>
            <div className="absolute -bottom-2 -left-2">
              <Code
                size={14}
                className="text-blue-400 animate-pulse"
                style={{ animationDelay: '0.5s' }}
              />
            </div>
          </div>

          {/* Enhanced Step Title with typing effect */}
          <h3 className="text-white font-bold text-2xl mb-3 animate-pulse">
            {currentStepData.title}
          </h3>

          {/* Step Subtitle */}
          <p className="text-gray-300 text-sm mb-8 animate-fade-in">
            {currentStepData.subtitle}
          </p>

          {/* Enhanced Progress Bar */}
          <div className="w-full bg-white/10 rounded-full h-3 mb-4 overflow-hidden relative">
            <div
              className={`h-full bg-gradient-to-r ${currentStepData.color} transition-all duration-300 ease-out rounded-full relative`}
              style={{ width: `${progress}%` }}
            >
              {/* Animated shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
            </div>
          </div>

          {/* Progress Text with enhanced styling */}
          <div className="flex justify-between text-sm text-gray-300 mb-8 font-medium">
            <span>Progress</span>
            <span className="text-white font-bold">{progress}%</span>
          </div>

          {/* Enhanced Step Indicators */}
          <div className="flex justify-center space-x-3 mb-6">
            {loadingSteps.map((step, index) => (
              <div key={index} className="flex flex-col items-center space-y-2">
                <div
                  className={`w-3 h-3 rounded-full transition-all duration-500 ${
                    index < currentStep
                      ? 'bg-green-400 scale-125 shadow-lg shadow-green-400/50'
                      : index === currentStep
                      ? `bg-gradient-to-r ${step.color} scale-110 animate-pulse shadow-lg`
                      : 'bg-white/20 scale-100'
                  }`}
                />
                <div
                  className={`w-1 h-1 rounded-full transition-all duration-300 ${
                    index <= currentStep ? 'bg-white/60' : 'bg-white/20'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Enhanced Fun Messages */}
          <div className="text-sm text-gray-300 bg-black/20 rounded-lg p-3 border border-white/10">
            <span className="animate-pulse">{currentStepData.message}</span>
          </div>

          {/* Loading dots animation */}
          <div className="flex justify-center space-x-1 mt-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-white/40 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Screenshot utility function
const createRoastImage = (roastData) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    // Set canvas size
    canvas.width = 800
    canvas.height = 600

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, '#1a1a2e')
    gradient.addColorStop(0.5, '#16213e')
    gradient.addColorStop(1, '#0f3460')

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Add decorative elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const radius = Math.random() * 3 + 1
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    // Add border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    ctx.lineWidth = 2
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40)

    // Add title
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 32px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('🔥 LeetCode Roast 🔥', canvas.width / 2, 80)

    // Add username
    ctx.fillStyle = '#a855f7'
    ctx.font = 'bold 24px Arial'
    ctx.fillText(`@${roastData.username}`, canvas.width / 2, 120)

    // Add roast text with word wrapping
    ctx.fillStyle = '#ffffff'
    ctx.font = '18px Arial'
    ctx.textAlign = 'left'

    const maxWidth = canvas.width - 80
    const lineHeight = 28
    const words = roastData.roast.split(' ')
    let line = ''
    let y = 180

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' '
      const metrics = ctx.measureText(testLine)
      const testWidth = metrics.width

      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, 40, y)
        line = words[n] + ' '
        y += lineHeight
      } else {
        line = testLine
      }
    }
    ctx.fillText(line, 40, y)

    // Add footer
    ctx.fillStyle = '#6b7280'
    ctx.font = '14px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(
      'Get your roast at https://roast-my-leetcode.vercel.app',
      canvas.width / 2,
      canvas.height - 40,
    )

    // Convert to blob
    canvas.toBlob(
      (blob) => {
        resolve(blob)
      },
      'image/png',
      0.9,
    )
  })
}

const Form = () => {
  const [formData, setFormData] = useState({
    username: '',
    platform: 'leetcode',
  })
  const [loading, setLoading] = useState(false)
  const [roastData, setRoastData] = useState(null)
  const [alert, setAlert] = useState(null)
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  // Show alert function
  const showAlert = (type, title, message, duration = 5000) => {
    const alertId = Date.now()
    setAlert({ id: alertId, type, title, message })
    setTimeout(() => {
      setAlert((prev) => (prev?.id === alertId ? null : prev))
    }, duration)
  }

  // Close alert function
  const closeAlert = () => {
    setAlert(null)
  }

  const onSubmitHandler = async () => {
    // Validation
    if (!formData.username.trim()) {
      showAlert('error', 'Validation Error', 'Please enter a username')
      return
    }

    setLoading(true)
    setRoastData(null)

    try {
      const response = await fetch('/api/roast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setRoastData({
          roast: data.roast,
          responseTime: data.responseTime,
          username: formData.username,
        })
        showAlert(
          'success',
          'Roast Generated! 🔥',
          'Your brutal roast is ready!',
          3000,
        )
      } else {
        // Handle different error cases
        let errorMessage = data.message || 'Something went wrong'
        let errorTitle = 'Roast Failed'

        if (response.status === 404) {
          errorTitle = 'User Not Found'
          errorMessage = `LeetCode user "${formData.username}" not found. Check the spelling!`
        } else if (response.status === 400) {
          errorTitle = 'Invalid Input'
        } else if (response.status >= 500) {
          errorTitle = 'Server Error'
          errorMessage =
            'Our roasting service is having issues. Try again in a moment!'
        }

        showAlert('error', errorTitle, errorMessage)
      }
    } catch (error) {
      console.error('Request error:', error)
      showAlert(
        'error',
        'Network Error',
        'Failed to connect to our servers. Check your internet!',
      )
    } finally {
      setLoading(false)
    }
  }

  const generateAnother = () => {
    setRoastData(null)
    setShowShareMenu(false)
    setIsLiked(false)
    setIsSaved(false)
    showAlert(
      'info',
      'Generating Another!',
      `Roasting @${formData.username} again! 🔥`,
      3000,
    )
  }

  const changeUser = () => {
    setRoastData(null)
    setShowShareMenu(false)
    setIsLiked(false)
    setIsSaved(false)
    setFormData((prev) => ({ ...prev, username: '' }))
    showAlert(
      'info',
      'New Victim?',
      'Enter a different username to roast! 😈',
      3000,
    )
  }

  // Enhanced sharing functions with image generation
  const shareWithImage = async (platform) => {
    try {
      showAlert(
        'info',
        'Creating Image...',
        'Generating your roast image...',
        2000,
      )

      const imageBlob = await createRoastImage(roastData)

      if (platform === 'twitter') {
        // For Twitter, we'll copy the image and provide instructions
        const item = new ClipboardItem({ 'image/png': imageBlob })
        await navigator.clipboard.write([item])

        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          `Just got roasted on my LeetCode skills! 🔥\n\nCheck your own roast at: ${window.location.href} \n\n(The image is copied, you can paste it here directly using CTRL/CMD + V)`,
        )}`
        window.open(twitterUrl, '_blank')
        showAlert(
          'success',
          'Image Copied!',
          'Image copied! Paste it in your tweet! 🐦',
          5000,
        )
      } else if (platform === 'linkedin') {
        const item = new ClipboardItem({ 'image/png': imageBlob })
        await navigator.clipboard.write([item])

        const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          window.location.href,
        )}`
        window.open(linkedinUrl, '_blank')
        showAlert(
          'success',
          'Image Copied!',
          'Image copied! Paste it in your LinkedIn post! 💼',
          5000,
        )
      } else if (platform === 'whatsapp') {
        const item = new ClipboardItem({ 'image/png': imageBlob })
        await navigator.clipboard.write([item])
        showAlert(
          'success',
          'Image Copied!',
          'Image copied! Paste it in WhatsApp! 💬',
          5000,
        )
      } else if (platform === 'instagram') {
        const item = new ClipboardItem({ 'image/png': imageBlob })
        await navigator.clipboard.write([item])
        showAlert(
          'success',
          'Image Copied!',
          'Image copied! Paste it in your Instagram story! 📸',
          5000,
        )
      } else if (platform === 'download') {
        const url = URL.createObjectURL(imageBlob)
        const a = document.createElement('a')
        a.href = url
        a.download = `leetcode-roast-${roastData.username}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        showAlert(
          'success',
          'Downloaded!',
          'Roast image saved to your device! 💾',
          3000,
        )
      }
    } catch (error) {
      console.error('Error creating/sharing image:', error)
      showAlert(
        'error',
        'Share Failed',
        'Could not create image. Try copying text instead!',
        3000,
      )
    }

    setShowShareMenu(false)
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    showAlert('success', 'Link Copied!', 'Share the link anywhere! 🔗', 3000)
    setShowShareMenu(false)
  }

  const toggleLike = () => {
    setIsLiked(!isLiked)
    showAlert(
      'success',
      isLiked ? 'Unliked!' : 'Liked!',
      isLiked ? 'Removed from favorites' : 'Added to favorites! ❤️',
      2000,
    )
  }

  const downloadRoast = () => {
    shareWithImage('download')
  }

  return (
    <>
      <div className="relative border border-white/20 max-w-md mx-auto md:min-w-lg shadow-xl rounded-2xl p-8 bg-white/5 backdrop-blur-lg">
        <h1 className="text-2xl font-bold text-center text-white mb-6">
          Roast My LeetCode 👀🔥
        </h1>

        {!roastData ? (
          <div className="flex flex-col space-y-6">
            <div className="flex flex-col">
              <div className="text-sm font-medium text-white mb-2">
                Enter your username
              </div>
              <input
                type="text"
                value={formData.username}
                placeholder="e.g. shivam_dev"
                disabled={loading}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                onKeyPress={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !loading &&
                    formData.username.trim()
                  ) {
                    onSubmitHandler()
                  }
                }}
                className="p-3 rounded-lg bg-white/20 text-white placeholder-gray-300 border border-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <p className="text-sm font-medium text-white mb-2">Platform</p>
              <div className="p-3 rounded-lg bg-white/20 text-white border border-gray-500 flex items-center justify-between">
                <span>LeetCode</span>
                <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                  Active
                </span>
              </div>
            </div>

            <button
              onClick={onSubmitHandler}
              disabled={loading || !formData.username.trim()}
              className="w-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 hover:from-purple-600 hover:via-purple-700 hover:to-purple-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg hover:shadow-purple-500/25 hover:shadow-xl transform hover:scale-[1.02] border border-purple-400/20"
            >
              {loading ? (
                <>
                  <Loader2 size={22} className="animate-spin" />
                  <span className="text-lg">Generating Roast...</span>
                </>
              ) : (
                <>
                  <Flame size={22} className="text-orange-300" />
                  <span className="text-lg">Roast My Code!</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-red-500/10 via-orange-500/10 to-yellow-500/10 border border-red-500/20 rounded-xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-red-500/20 to-transparent rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-orange-500/20 to-transparent rounded-full blur-lg"></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Flame className="text-red-400" size={24} />
                    <h2 className="text-lg font-bold text-white">
                      Your Roast is Ready!
                    </h2>
                  </div>
                </div>

                <div className="bg-black/40 backdrop-blur-sm rounded-lg p-5 mb-4 border border-white/10">
                  <p className="text-white text-sm leading-relaxed font-medium">
                    {roastData.roast}
                  </p>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-300 bg-white/10 px-2 py-1 rounded-full">
                      👤 @{roastData.username}
                    </span>
                    {roastData.responseTime && (
                      <span className="text-gray-400 bg-white/5 px-2 py-1 rounded-full">
                        ⚡ {roastData.responseTime}ms
                      </span>
                    )}
                  </div>
                  <span className="text-gray-400 text-xs">
                    {new Date().toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={downloadRoast}
              className="flex w-full items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-green-500/20 text-emerald-300 hover:from-emerald-500/30 hover:to-green-500/30 hover:text-emerald-200 transition-all duration-300 font-medium text-sm border border-emerald-400/30 shadow-lg shadow-emerald-500/10 transform hover:scale-105"
            >
              <Download size={16} />
              <span>Download Image</span>
            </button>

            <div className="space-y-4">
              <div className="flex space-x-4">
                <button
                  onClick={generateAnother}
                  className="flex-1 bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white font-bold py-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg hover:shadow-purple-500/25 hover:shadow-xl transform hover:scale-[1.02] border border-purple-400/20"
                >
                  <RefreshCw size={20} />
                  <span>Roast Again</span>
                </button>

                <button
                  onClick={changeUser}
                  className="flex-1 bg-gradient-to-r from-slate-600 via-slate-700 to-gray-700 hover:from-slate-700 hover:via-slate-800 hover:to-gray-800 text-white font-bold py-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg hover:shadow-slate-500/25 hover:shadow-xl transform hover:scale-[1.02] border border-slate-400/20"
                >
                  <span>New User</span>
                </button>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(roastData.roast)
                    showAlert(
                      'success',
                      'Copied!',
                      'Roast copied to clipboard',
                      2000,
                    )
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-500 via-blue-600 to-cyan-600 hover:from-blue-600 hover:via-blue-700 hover:to-cyan-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-blue-500/25 hover:shadow-xl transform hover:scale-[1.02] border border-blue-400/20"
                >
                  <Copy size={18} />
                  <span>Copy Text</span>
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 via-green-600 to-teal-600 hover:from-emerald-600 hover:via-green-700 hover:to-teal-700 text-white font-semibold rounded-xl transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-emerald-500/25 hover:shadow-xl transform hover:scale-[1.02] border border-emerald-400/20"
                  >
                    <Share2 size={18} />
                    <span>Share</span>
                  </button>

                  {showShareMenu && (
                    <div className="absolute bottom-full mb-3 right-0 bg-black/80 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl z-50 min-w-64 overflow-hidden">
                      <div className="p-3 space-y-2">
                        <div className="px-4 py-3 text-sm font-bold text-white border-b border-white/10 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-t-xl">
                          🔥 Share your roast image
                        </div>

                        <button
                          onClick={() => shareWithImage('twitter')}
                          className="w-full text-left px-4 py-3.5 text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-white/5 rounded-xl transition-all duration-300 flex items-center space-x-4 group border border-transparent hover:border-white/10"
                        >
                          <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            <span className="text-white text-lg font-bold">
                              𝕏
                            </span>
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-semibold block">
                              Twitter
                            </span>
                            <p className="text-xs text-gray-400">
                              Share image on X
                            </p>
                          </div>
                          <Camera
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <button
                          onClick={() => shareWithImage('linkedin')}
                          className="w-full text-left px-4 py-3.5 text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-white/5 rounded-xl transition-all duration-300 flex items-center space-x-4 group border border-transparent hover:border-white/10"
                        >
                          <div className="w-9 h-9 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            <Linkedin size={16} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-semibold block">
                              LinkedIn
                            </span>
                            <p className="text-xs text-gray-400">
                              Professional image share
                            </p>
                          </div>
                          <Camera
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <button
                          onClick={() => shareWithImage('whatsapp')}
                          className="w-full text-left px-4 py-3.5 text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-white/5 rounded-xl transition-all duration-300 flex items-center space-x-4 group border border-transparent hover:border-white/10"
                        >
                          <div className="w-9 h-9 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            <MessageCircle size={16} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-semibold block">
                              WhatsApp
                            </span>
                            <p className="text-xs text-gray-400">
                              Send image to contacts
                            </p>
                          </div>
                          <Camera
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <button
                          onClick={() => shareWithImage('instagram')}
                          className="w-full text-left px-4 py-3.5 text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-white/5 rounded-xl transition-all duration-300 flex items-center space-x-4 group border border-transparent hover:border-white/10"
                        >
                          <div className="w-9 h-9 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            <Camera size={16} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-semibold block">
                              Instagram
                            </span>
                            <p className="text-xs text-gray-400">
                              Copy image for stories
                            </p>
                          </div>
                          <Camera
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <div className="border-t border-white/10 mt-3 pt-3">
                          <button
                            onClick={copyLink}
                            className="w-full text-left px-4 py-3.5 text-white hover:bg-gradient-to-r hover:from-white/10 hover:to-white/5 rounded-xl transition-all duration-300 flex items-center space-x-4 group border border-transparent hover:border-white/10"
                          >
                            <div className="w-9 h-9 bg-gradient-to-r from-gray-600 to-gray-700 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                              <Link size={16} className="text-white" />
                            </div>
                            <div className="flex-1">
                              <span className="text-sm font-semibold block">
                                Copy Link
                              </span>
                              <p className="text-xs text-gray-400">
                                Share anywhere
                              </p>
                            </div>
                            <Copy
                              size={14}
                              className="text-gray-400 group-hover:text-white transition-colors"
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <Footer />
      </div>

      {/* Enhanced Progressive Loading Component */}
      <ProgressiveLoading
        isVisible={loading}
        onComplete={() => setLoading(false)}
      />

      {/* Enhanced Alert System */}
      {alert && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right-full duration-300">
          <div
            className={`max-w-sm rounded-lg shadow-lg border backdrop-blur-lg p-4 ${
              alert.type === 'error'
                ? 'bg-red-500/10 border-red-500/20 text-red-100'
                : alert.type === 'success'
                ? 'bg-green-500/10 border-green-500/20 text-green-100'
                : 'bg-blue-500/10 border-blue-500/20 text-blue-100'
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                {alert.type === 'error' && (
                  <AlertCircle size={20} className="text-red-400 mt-0.5" />
                )}
                {alert.type === 'success' && (
                  <CheckCircle size={20} className="text-green-400 mt-0.5" />
                )}
                {alert.type === 'info' && (
                  <Flame size={20} className="text-blue-400 mt-0.5" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm">{alert.title}</h4>
                <p className="text-xs mt-1 opacity-90">{alert.message}</p>
              </div>
              <button
                onClick={closeAlert}
                className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Form
