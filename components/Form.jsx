'use client'
import { useState, useEffect } from 'react'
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
  Heart,
  ExternalLink,
  Linkedin,
  Link,
  Database,
  Brain,
  Zap,
} from 'lucide-react'
import Footer from './Footer'

// Progressive Loading Component
const ProgressiveLoading = ({ isVisible, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)

  const loadingSteps = [
    {
      icon: Database,
      title: 'Fetching LeetCode Data',
      subtitle: 'Analyzing your coding profile...',
      duration: 2000,
      progressEnd: 35,
      message: '📊 Scanning your LeetCode shame...',
    },
    {
      icon: Brain,
      title: 'AI Processing',
      subtitle: 'Crafting the perfect roast...',
      duration: 2500,
      progressEnd: 80,
      message: '🧠 AI is judging your code choices...',
    },
    {
      icon: Zap,
      title: 'Finalizing Roast',
      subtitle: 'Adding the brutal finishing touches...',
      duration: 1000,
      progressEnd: 100,
      message: '🔥 Preparing maximum damage...',
    },
  ]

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center max-w-md w-full mx-4">
        {/* Animated Icon */}
        <div className="relative mb-6">
          <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto">
            <IconComponent
              size={32}
              className={`text-purple-400 ${
                currentStep === 1 ? 'animate-pulse' : 'animate-spin'
              }`}
            />
          </div>
          {progress === 100 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <CheckCircle
                size={32}
                className="text-green-400 animate-bounce"
              />
            </div>
          )}
        </div>

        {/* Step Title */}
        <h3 className="text-white font-semibold text-xl mb-2">
          {currentStepData.title}
        </h3>

        {/* Step Subtitle */}
        <p className="text-gray-300 text-sm mb-6">{currentStepData.subtitle}</p>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 rounded-full h-2 mb-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-200 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Progress Text */}
        <div className="flex justify-between text-xs text-gray-400 mb-6">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>

        {/* Step Indicators */}
        <div className="flex justify-center space-x-2 mb-4">
          {loadingSteps.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index <= currentStep ? 'bg-purple-400 scale-110' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Fun Messages */}
        <div className="text-xs text-gray-400">{currentStepData.message}</div>
      </div>
    </div>
  )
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

  const shareToTwitter = () => {
    const text = `Just got roasted on my LeetCode skills! 🔥\n\n"${roastData.roast}"\n\nCheck your own roast at:`
    const url = window.location.href
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      text,
    )}&url=${encodeURIComponent(url)}`
    window.open(twitterUrl, '_blank')
    showAlert(
      'success',
      'Shared to Twitter!',
      'Your roast is being shared! 🐦',
      3000,
    )
    setShowShareMenu(false)
  }

  const shareToLinkedIn = () => {
    const text = `Just got an honest review of my coding skills! 😅\n\n"${roastData.roast}"\n\nSometimes we need brutal honesty to improve! 💪`
    const url = window.location.href
    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      url,
    )}&summary=${encodeURIComponent(text)}`
    window.open(linkedinUrl, '_blank')
    showAlert(
      'success',
      'Shared to LinkedIn!',
      'Professional roasting! 💼',
      3000,
    )
    setShowShareMenu(false)
  }

  const shareToWhatsApp = () => {
    const text = `🔥 Just got brutally roasted on my coding skills! 😅\n\n"${roastData.roast}"\n\nWant to get roasted too? Check out: ${window.location.href}`
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(whatsappUrl, '_blank')
    showAlert(
      'success',
      'Shared to WhatsApp!',
      'Your roast is being shared! 💬',
      3000,
    )
    setShowShareMenu(false)
  }

  const shareToInstagram = () => {
    const text = `🔥 Got roasted on my coding skills!\n\n"${roastData.roast}"\n\n#LeetCodeRoast #CodingLife #Programming`
    navigator.clipboard.writeText(text)
    showAlert(
      'info',
      'Text Copied!',
      'Paste this in your Instagram story or post! 📸',
      5000,
    )
    setShowShareMenu(false)
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    showAlert('success', 'Link Copied!', 'Share the link anywhere! 🔗', 3000)
    setShowShareMenu(false)
  }

  const takeScreenshot = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My LeetCode Roast',
          text: roastData.roast,
          url: window.location.href,
        })
        showAlert('success', 'Shared!', 'Roast shared successfully! 📤', 3000)
      } else {
        navigator.clipboard.writeText(
          `🔥 My LeetCode Roast:\n\n"${roastData.roast}"\n\nGet yours at: ${window.location.href}`,
        )
        showAlert(
          'success',
          'Copied!',
          'Roast copied! Share it anywhere! 📋',
          3000,
        )
      }
      setShowShareMenu(false)
    } catch (error) {
      showAlert('error', 'Share Failed', 'Try copying the text instead!', 3000)
    }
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
    const content = `🔥 LeetCode Roast for @${roastData.username}\n\n"${
      roastData.roast
    }"\n\nGenerated at: ${new Date().toLocaleString()}\nFrom: ${
      window.location.href
    }`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leetcode-roast-${roastData.username}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showAlert('success', 'Downloaded!', 'Roast saved to your device! 💾', 3000)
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
              <span>Download</span>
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
                          🔥 Share your roast
                        </div>

                        <button
                          onClick={shareToTwitter}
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
                              Share on X platform
                            </p>
                          </div>
                          <ExternalLink
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <button
                          onClick={shareToLinkedIn}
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
                              Professional network
                            </p>
                          </div>
                          <ExternalLink
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <button
                          onClick={shareToWhatsApp}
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
                              Send to contacts
                            </p>
                          </div>
                          <ExternalLink
                            size={14}
                            className="text-gray-400 group-hover:text-white transition-colors"
                          />
                        </button>

                        <button
                          onClick={shareToInstagram}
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
                              Copy for stories
                            </p>
                          </div>
                          <Copy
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

      {/* Progressive Loading Component */}
      <ProgressiveLoading
        isVisible={loading}
        onComplete={() => setLoading(false)}
      />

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
