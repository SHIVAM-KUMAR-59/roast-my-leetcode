import { prisma } from '@/config/prismaClient'

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql'

// Use Groq (fastest free option) or OpenRouter
const USE_GROQ = true // Switch to false to use OpenRouter instead
const GROQ_API_KEY = process.env.GROQ_API_KEY
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

const BASE_LEETCODE_QUERY = `
  query userPublicProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        realName
        aboutMe
        skillTags
        ranking
      }
      submitStats {
        acSubmissionNum {
          difficulty
          count
        }
        totalSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`

const ENHANCED_LEETCODE_QUERY = `
  query userPublicProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        realName
        aboutMe
        skillTags
        ranking
      }
      submitStats {
        acSubmissionNum {
          difficulty
          count
        }
        totalSubmissionNum {
          difficulty
          count
        }
      }
      badges {
        id
        displayName
      }
      languageProblemCount {
        languageName
        problemsSolved
      }
    }
  }
`

// Constraint-based prompt structures for maximum variety
const PROMPT_STRUCTURES = [
  {
    instruction:
      'Start with a sarcastic question, then destroy them with facts',
    template: (data) =>
      `You're a savage coding mentor. Start with a sarcastic question about ${data.username}'s skills, then brutally roast them based on these facts: ${data.problemsSolved} problems (${data.easyCount} easy, ${data.mediumCount} medium, ${data.hardCount} hard), ${data.submissionRatio}% success rate. Keep it to 2-3 sentences.`,
  },
  {
    instruction: 'Use a metaphor comparing them to something pathetic',
    template: (data) =>
      `Compare ${data.username} to something embarrassingly easy or pathetic based on their stats: ${data.problemsSolved} total problems with ${data.hardCount} hard problems and ${data.submissionRatio}% success rate. Make it creative and brutal. 2-3 sentences.`,
  },
  {
    instruction: "Write it as a disappointed mentor's feedback",
    template: (data) =>
      `You're ${data.username}'s disappointed coding mentor. Give them brutally honest feedback about their ${data.problemsSolved} problems (${data.easyPercent}% easy), ${data.hardCount} hard problems, and ${data.submissionRatio}% success rate. Be savage but sound like you care (you don't). 2-3 sentences.`,
  },
  {
    instruction: 'Make it sound like a news headline exposing their mediocrity',
    template: (data) =>
      `Write a satirical news headline and brief article exposing ${data.username}'s coding mediocrity: ${data.problemsSolved} problems, but ${data.easyCount} are easy and only ${data.hardCount} are hard. Success rate: ${data.submissionRatio}%. Make it funny and brutal. 2-3 sentences.`,
  },
  {
    instruction:
      'Use the structure: Observation → Evidence → Brutal conclusion',
    template: (data) =>
      `Roast ${data.username} using this structure: First observe their pattern, cite evidence (${data.problemsSolved} problems, ${data.easyPercent}% easy, ${data.hardCount} hard, ${data.submissionRatio}% success), then deliver a brutal conclusion. 2-3 sentences.`,
  },
  {
    instruction: 'Start with fake praise that turns into a savage insult',
    template: (data) =>
      `Give ${data.username} sarcastic praise about their ${data.problemsSolved} problems solved, then flip it into a savage roast by revealing ${data.easyPercent}% are easy, only ${data.hardCount} are hard, and ${data.submissionRatio}% success rate. Make the transition brutal. 2-3 sentences.`,
  },
  {
    instruction: 'Compare their stats to something absurdly easy',
    template: (data) =>
      `Compare ${data.username}'s achievement of ${data.problemsSolved} problems (${data.hardCount} hard problems, ${data.submissionRatio}% success) to something absurdly easy that's still more impressive. Be creative and savage. 2-3 sentences.`,
  },
  {
    instruction: 'Write it like a 1-star product review',
    template: (data) =>
      `Write a savage 1-star review of ${data.username} as a developer. Mention their ${data.problemsSolved} problems with only ${data.hardCount} hard ones, ${data.submissionRatio}% success rate, and why you'd never hire them. Make it funny. 2-3 sentences.`,
  },
  {
    instruction: 'Roast them like a stand-up comedian',
    template: (data) =>
      `You're a stand-up comedian roasting ${data.username}'s coding journey. Mock their ${data.problemsSolved} problems (${data.easyPercent}% easy!), ${data.hardCount} hard problems, and ${data.submissionRatio}% success rate. Make it conversational and brutal. 2-3 sentences.`,
  },
  {
    instruction: "Write as if they're in denial about their skill level",
    template: (data) =>
      `${data.username} thinks they're skilled but has ${data.problemsSolved} problems with ${data.easyPercent}% easy and only ${data.hardCount} hard. Success rate: ${data.submissionRatio}%. Roast their delusion brutally. 2-3 sentences.`,
  },
]

// Calculate similarity between roasts
function calculateSimilarity(text1, text2) {
  const normalize = (text) =>
    text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .trim()
  const norm1 = normalize(text1)
  const norm2 = normalize(text2)

  // Check for obvious substring matches
  if (
    norm1.includes(norm2.substring(0, 40)) ||
    norm2.includes(norm1.substring(0, 40))
  ) {
    return 0.85
  }

  const words1 = norm1.split(/\s+/)
  const words2 = norm2.split(/\s+/)
  const set1 = new Set(words1)
  const set2 = new Set(words2)
  const intersection = new Set([...set1].filter((x) => set2.has(x)))
  const union = new Set([...set1, ...set2])

  return intersection.size / union.size
}

function isTooSimilar(newRoast, recentRoasts, threshold = 0.3) {
  return recentRoasts.some(
    (recent) => calculateSimilarity(newRoast, recent.text) > threshold,
  )
}

// Generate roast using Groq (free and fast)
async function generateWithGroq(userData, promptStructure) {
  const prompt = promptStructure.template(userData)

  try {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile', // Fast and smart
          messages: [
            {
              role: 'system',
              content:
                'You are a savage, witty coding mentor who roasts developers with creative humor. Keep responses to 2-3 sentences max. Be brutal but funny.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 1.4,
          max_tokens: 150,
          top_p: 0.9,
        }),
      },
    )

    if (!response.ok) throw new Error(`Groq API error: ${response.status}`)

    const data = await response.json()
    return data.choices[0].message.content.trim()
  } catch (error) {
    console.error('Groq generation failed:', error.message)
    return null
  }
}

// Generate roast using OpenRouter (alternative)
async function generateWithOpenRouter(userData, promptStructure) {
  const prompt = promptStructure.template(userData)

  try {
    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://roast-my-leetcode.app', // Replace with your domain
        },
        body: JSON.stringify({
          model: 'google/gemma-2-9b-it:free', // Free tier
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 1.3,
          max_tokens: 150,
        }),
      },
    )

    if (!response.ok)
      throw new Error(`OpenRouter API error: ${response.status}`)

    const data = await response.json()
    return data.choices[0].message.content.trim()
  } catch (error) {
    console.error('OpenRouter generation failed:', error.message)
    return null
  }
}

// Main generation function with retries
async function generateUniqueRoast(userData, recentRoasts) {
  const maxAttempts = 5

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // Pick a random prompt structure (different each time)
    const structureIndex = (Date.now() + attempt * 7) % PROMPT_STRUCTURES.length
    const promptStructure = PROMPT_STRUCTURES[structureIndex]

    // Generate roast
    let roast = null
    if (USE_GROQ && GROQ_API_KEY) {
      roast = await generateWithGroq(userData, promptStructure)
    } else if (OPENROUTER_API_KEY) {
      roast = await generateWithOpenRouter(userData, promptStructure)
    }

    // Check if unique
    if (roast && roast.length > 30 && !isTooSimilar(roast, recentRoasts)) {
      return {
        roast,
        attempt: attempt + 1,
        method: USE_GROQ ? 'groq' : 'openrouter',
      }
    }

    console.log(
      `Attempt ${attempt + 1} - roast too similar or invalid, retrying...`,
    )
  }

  // Fallback
  return {
    roast: generateFallbackRoast(userData),
    attempt: maxAttempts,
    method: 'fallback',
  }
}

// Simple fallback if all else fails
function generateFallbackRoast(userData) {
  const fallbacks = [
    `${userData.username}, ${userData.problemsSolved} problems with ${userData.easyPercent}% easy? Even a coding tutorial villain has higher standards. That ${userData.hardCount} hard problems out of ${userData.problemsSolved} total is basically a cry for help!`,

    `Breaking: Local developer ${userData.username} discovers the easy section, never leaves. ${userData.hardCount} hard problems, ${userData.submissionRatio}% success rate - that's not a profile, that's a comfort zone with a database entry!`,

    `${userData.username}'s coding journey: Step 1: Solve ${userData.easyCount} easy problems. Step 2: Think you're elite. Step 3: Avoid growth forever. Success rate: ${userData.submissionRatio}% (somehow still disappointing).`,
  ]

  return fallbacks[Date.now() % fallbacks.length]
}

function analyzeUserData(platformResponse) {
  const profile = platformResponse.profile || {}
  const submitStats = platformResponse.submitStats || {}
  const languages = platformResponse.languageProblemCount || []
  const badges = platformResponse.badges || []

  const easyCount =
    submitStats.acSubmissionNum?.find((s) => s.difficulty === 'Easy')?.count ||
    0
  const mediumCount =
    submitStats.acSubmissionNum?.find((s) => s.difficulty === 'Medium')
      ?.count || 0
  const hardCount =
    submitStats.acSubmissionNum?.find((s) => s.difficulty === 'Hard')?.count ||
    0
  const totalSolved = easyCount + mediumCount + hardCount

  const totalAttempts =
    submitStats.totalSubmissionNum?.reduce((sum, s) => sum + s.count, 0) ||
    totalSolved
  const successRate =
    totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 100) : 0

  return {
    username: platformResponse.username,
    problemsSolved: totalSolved,
    easyCount,
    mediumCount,
    hardCount,
    easyPercent:
      totalSolved > 0 ? Math.round((easyCount / totalSolved) * 100) : 0,
    submissionRatio: successRate,
    ranking: profile.ranking || 'Unranked',
    badges: badges.length || 0,
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ message: 'Method not allowed', success: false })
  }

  const startTime = Date.now()

  try {
    let { username, platform } = req.body

    if (!username) {
      return res
        .status(400)
        .json({ message: 'Username is required', success: false })
    }

    platform = platform || 'leetcode'

    // Check API key
    if (!GROQ_API_KEY && !OPENROUTER_API_KEY) {
      return res.status(500).json({
        message:
          'No AI API key configured. Set GROQ_API_KEY or OPENROUTER_API_KEY',
        success: false,
      })
    }

    // Fetch recent roasts
    let recentRoasts = []
    try {
      recentRoasts = await prisma.roast.findMany({
        where: { user: { username, platform } },
        orderBy: { createdAt: 'desc' },
        take: 15,
        select: { text: true },
      })
    } catch (dbError) {
      console.log('DB query failed:', dbError.message)
    }

    // Fetch LeetCode data
    const leetcodeController = new AbortController()
    const leetcodeTimeout = setTimeout(() => leetcodeController.abort(), 5000)

    let platformResponse = null
    try {
      let response = await fetch(LEETCODE_GRAPHQL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: ENHANCED_LEETCODE_QUERY,
          variables: { username },
        }),
        signal: leetcodeController.signal,
      })

      let data = await response.json()

      if (data.errors || !data.data?.matchedUser) {
        response = await fetch(LEETCODE_GRAPHQL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: BASE_LEETCODE_QUERY,
            variables: { username },
          }),
          signal: leetcodeController.signal,
        })
        data = await response.json()
      }

      clearTimeout(leetcodeTimeout)
      platformResponse = data.data?.matchedUser

      if (!platformResponse) {
        return res.status(404).json({
          message: 'User not found on LeetCode',
          success: false,
        })
      }
    } catch (error) {
      clearTimeout(leetcodeTimeout)
      return res.status(404).json({
        message: 'Failed to fetch LeetCode profile',
        success: false,
      })
    }

    // Analyze user data
    const userData = analyzeUserData(platformResponse)

    // Generate unique roast
    const result = await generateUniqueRoast(userData, recentRoasts)

    // Save to database (non-blocking)
    setImmediate(async () => {
      try {
        let user = await prisma.user.findUnique({
          where: { username_platform: { username, platform } },
        })

        if (!user) {
          await prisma.user.create({
            data: {
              username,
              platform,
              roasts: { create: { text: result.roast } },
            },
          })
        } else {
          await prisma.roast.create({
            data: {
              text: result.roast,
              userId: user.id,
            },
          })
        }
      } catch (dbError) {
        console.error('DB error:', dbError.message)
      }
    })

    const totalTime = Date.now() - startTime
    console.log(
      `Total: ${totalTime}ms, Method: ${result.method}, Attempts: ${result.attempt}`,
    )

    return res.status(200).json({
      success: true,
      roast: result.roast,
      responseTime: totalTime,
      metadata: {
        method: result.method,
        attempts: result.attempt,
      },
    })
  } catch (error) {
    console.error('Handler error:', error)
    return res.status(500).json({
      message: 'Internal server error',
      success: false,
    })
  }
}
