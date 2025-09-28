'use client'
import { useState } from 'react'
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
  Bookmark,
  ExternalLink,
  Linkedin,
  Facebook,
  Mail,
  Link,
} from 'lucide-react'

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

  const shareToFacebook = () => {
    const url = window.location.href
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      url,
    )}&quote=${encodeURIComponent(
      `🔥 Got roasted on my coding skills!\n\n"${roastData.roast}"\n\n#CodingLife #Programming`,
    )}`
    window.open(facebookUrl, '_blank')
    showAlert(
      'success',
      'Shared to Facebook!',
      'Your roast is being shared! 📘',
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

  const shareViaEmail = () => {
    const subject = 'Check out my LeetCode roast! 🔥'
    const body = `Hey!\n\nI just got roasted on my coding skills and thought you'd find it funny:\n\n"${roastData.roast}"\n\nWant to get your own roast? Check it out: ${window.location.href}\n\nCheers!`
    const emailUrl = `mailto:?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`
    window.location.href = emailUrl
    showAlert(
      'success',
      'Email Ready!',
      'Email client opened with your roast! 📧',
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

  const toggleSave = () => {
    setIsSaved(!isSaved)
    showAlert(
      'success',
      isSaved ? 'Unsaved!' : 'Saved!',
      isSaved ? 'Removed from saved roasts' : 'Saved for later! 📚',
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
      <div className="relative border border-white/20 shadow-xl rounded-2xl p-8 w-full max-w-md bg-white/5 backdrop-blur-lg">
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
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Generating Roast...</span>
                </>
              ) : (
                <>
                  <Flame size={20} />
                  <span>Roast Me</span>
                </>
              )}
            </button>

            {loading && (
              <div className="text-center text-gray-300 text-sm">
                <p>🔥 Preparing your savage roast...</p>
                <p className="text-xs mt-1">This may take 5-10 seconds</p>
              </div>
            )}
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
                  <div className="px-3 py-1 bg-red-500/20 text-red-300 text-xs rounded-full border border-red-500/30 font-medium">
                    🌶️ SPICY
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

            <div className="flex items-center justify-between bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="flex items-center space-x-4">
                <button
                  onClick={toggleLike}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-full transition-all duration-200 ${
                    isLiked
                      ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  <Heart size={14} className={isLiked ? 'fill-current' : ''} />
                  <span className="text-xs font-medium">
                    {isLiked ? 'Liked' : 'Like'}
                  </span>
                </button>

                <button
                  onClick={toggleSave}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-full transition-all duration-200 ${
                    isSaved
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  <Bookmark
                    size={14}
                    className={isSaved ? 'fill-current' : ''}
                  />
                  <span className="text-xs font-medium">
                    {isSaved ? 'Saved' : 'Save'}
                  </span>
                </button>
              </div>

              <button
                onClick={downloadRoast}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-white/10 text-gray-300 hover:bg-white/20 transition-all duration-200"
              >
                <Download size={14} />
                <span className="text-xs font-medium">Download</span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex space-x-3">
                <button
                  onClick={generateAnother}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 shadow-lg"
                >
                  <RefreshCw size={18} />
                  <span>Roast Again</span>
                </button>

                <button
                  onClick={changeUser}
                  className="flex-1 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 shadow-lg"
                >
                  <span>New User</span>
                </button>
              </div>

              <div className="flex space-x-3">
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
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-2.5 rounded-lg transition duration-200 flex items-center justify-center space-x-2 text-sm shadow-md"
                >
                  <Copy size={16} />
                  <span>Copy Text</span>
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium rounded-lg transition duration-200 flex items-center space-x-2 text-sm shadow-md"
                  >
                    <Share2 size={16} />
                    <span>Share</span>
                  </button>

                  {showShareMenu && (
                    <div className="absolute bottom-full mb-2 right-0 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl z-50 min-w-56 overflow-hidden">
                      <div className="p-2 space-y-1">
                        <div className="px-3 py-2 text-xs font-semibold text-gray-300 border-b border-white/10">
                          Share your roast
                        </div>

                        <button
                          onClick={shareToTwitter}
                          className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                        >
                          <div className="w-7 h-7 bg-black rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm font-bold">
                              𝕏
                            </span>
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium">Twitter</span>
                            <p className="text-xs text-gray-400">Share on X</p>
                          </div>
                          <ExternalLink size={12} className="text-gray-400" />
                        </button>

                        <button
                          onClick={shareToLinkedIn}
                          className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                        >
                          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Linkedin size={14} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium">
                              LinkedIn
                            </span>
                            <p className="text-xs text-gray-400">
                              Professional network
                            </p>
                          </div>
                          <ExternalLink size={12} className="text-gray-400" />
                        </button>

                        <button
                          onClick={shareToFacebook}
                          className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                        >
                          <div className="w-7 h-7 bg-blue-700 rounded-lg flex items-center justify-center">
                            <Facebook size={14} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium">
                              Facebook
                            </span>
                            <p className="text-xs text-gray-400">
                              Share with friends
                            </p>
                          </div>
                          <ExternalLink size={12} className="text-gray-400" />
                        </button>

                        <button
                          onClick={shareToWhatsApp}
                          className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                        >
                          <div className="w-7 h-7 bg-green-500 rounded-lg flex items-center justify-center">
                            <MessageCircle size={14} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium">
                              WhatsApp
                            </span>
                            <p className="text-xs text-gray-400">
                              Send to contacts
                            </p>
                          </div>
                          <ExternalLink size={12} className="text-gray-400" />
                        </button>

                        <button
                          onClick={shareViaEmail}
                          className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                        >
                          <div className="w-7 h-7 bg-red-500 rounded-lg flex items-center justify-center">
                            <Mail size={14} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium">Email</span>
                            <p className="text-xs text-gray-400">
                              Send via email
                            </p>
                          </div>
                          <ExternalLink size={12} className="text-gray-400" />
                        </button>

                        <button
                          onClick={shareToInstagram}
                          className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                        >
                          <div className="w-7 h-7 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                            <Camera size={14} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium">
                              Instagram
                            </span>
                            <p className="text-xs text-gray-400">
                              Copy for stories
                            </p>
                          </div>
                          <Copy size={12} className="text-gray-400" />
                        </button>

                        <div className="border-t border-white/10 mt-2 pt-2">
                          <button
                            onClick={copyLink}
                            className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                          >
                            <div className="w-7 h-7 bg-gray-600 rounded-lg flex items-center justify-center">
                              <Link size={14} className="text-white" />
                            </div>
                            <div className="flex-1">
                              <span className="text-sm font-medium">
                                Copy Link
                              </span>
                              <p className="text-xs text-gray-400">
                                Share anywhere
                              </p>
                            </div>
                            <Copy size={12} className="text-gray-400" />
                          </button>

                          <button
                            onClick={takeScreenshot}
                            className="w-full text-left px-3 py-2.5 text-white hover:bg-white/10 rounded-lg transition duration-200 flex items-center space-x-3"
                          >
                            <div className="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center">
                              <Share2 size={14} className="text-white" />
                            </div>
                            <div className="flex-1">
                              <span className="text-sm font-medium">
                                More Options
                              </span>
                              <p className="text-xs text-gray-400">
                                Native sharing
                              </p>
                            </div>
                            <ExternalLink size={12} className="text-gray-400" />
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
      </div>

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

      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center">
            <Loader2
              size={48}
              className="animate-spin text-purple-400 mx-auto mb-4"
            />
            <h3 className="text-white font-semibold text-lg mb-2">
              Generating Your Roast
            </h3>
            <p className="text-gray-300 text-sm">
              Our AI is cooking up something brutal... 🔥
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default Form
