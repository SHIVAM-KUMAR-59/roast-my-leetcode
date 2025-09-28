import { prisma } from '@/config/prismaClient'

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql'
const HUGGING_FACE_API_KEY = process.env.HUGGING_FACE_API_KEY

// Fastest models only - prioritized by speed
const FAST_MODELS = [
  'gpt2', // Fastest, most reliable
  'openai-community/gpt2', // Backup
]

const MODEL_NAME = process.env.HUGGING_FACE_MODEL_NAME || FAST_MODELS[0]

// Conservative LeetCode query - only public fields that definitely work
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

// Enhanced query with additional fields (fallback if base fails)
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

// Creative roast templates with placeholders for dynamic data
const ROAST_TEMPLATES = [
  'coding patterns',
  'problem solving approach',
  'skill progression',
  'consistency analysis',
  'language preference mockery',
  'ranking roast',
  'streak analysis',
  'badge collection',
  'submission patterns',
  'algorithm knowledge',
]

function generateCreativePrompt(userData, templateType) {
  const {
    username,
    problemsSolved,
    skills,
    ranking,
    languages,
    weakestAreas,
    submissionRatio,
    easyCount,
    mediumCount,
    hardCount,
    badges,
    difficultyRatio,
    hasRealName,
  } = userData

  const basePrompts = {
    'coding patterns': `Roast ${username} who solved ${problemsSolved} problems (${easyCount} easy, ${mediumCount} medium, ${hardCount} hard) but clearly avoids challenges. Success rate: ${submissionRatio}%. Be brutally creative:`,

    'skill progression': `Destroy ${username} who thinks ${problemsSolved} problems makes them skilled. Skills listed: ${skills}. Ranking: ${ranking}. That's ${difficultyRatio} - pathetic! Create a savage roast:`,

    'difficulty analysis': `Obliterate ${username} whose problem breakdown is embarrassing: ${easyCount} easy, ${mediumCount} medium, ${hardCount} hard problems. They're clearly afraid of ${weakestAreas}. Be mercilessly creative:`,

    'language preference mockery': `Annihilate ${username} who codes in ${languages}. With ${problemsSolved} problems and ${submissionRatio}% success rate, they're lost. Only ${hardCount} hard problems? Coward! Make it savage:`,

    'badge collection': `Mock ${username} who has ${badges} badges but still can't code. ${problemsSolved} problems solved, mostly easy (${difficultyRatio}). Even participation trophies are embarrassed. Be brutally original:`,

    'ranking roast': `Destroy ${username} whose ranking "${ranking}" screams mediocrity. ${problemsSolved} problems with ${hardCount} hard ones? My calculator has more problem-solving skills. Be savagely creative:`,

    'comfort zone': `Savage ${username} who's stuck in easy mode: ${easyCount} easy vs ${hardCount} hard problems. Success rate ${submissionRatio}% because they avoid real challenges. Their weakness in ${weakestAreas} shows. Be merciless:`,

    'skill mismatch': `Roast ${username} who lists "${skills}" as skills but has ${hardCount} hard problems solved. That's like claiming to be a chef but only making toast. ${submissionRatio}% success rate proves it. Be creatively brutal:`,

    'progression failure': `Demolish ${username}'s coding delusions. ${problemsSolved} problems but ${difficultyRatio}. Uses ${languages} like a confused beginner. ${weakestAreas} weakness is just the tip of the iceberg. Be savagely unique:`,

    'performance analysis': `Destroy ${username} whose stats tell a sad story: ${problemsSolved} problems, ${submissionRatio}% success, afraid of ${weakestAreas}. That ${difficultyRatio} ratio shows they gave up on growth. Be brutally witty:`,
  }

  return basePrompts[templateType] || basePrompts['coding patterns']
}

function analyzeUserData(platformResponse) {
  const profile = platformResponse.profile || {}
  const submitStats = platformResponse.submitStats || {}
  const languages = platformResponse.languageProblemCount || []
  const badges = platformResponse.badges || []

  // Calculate basic metrics that we can always get
  const totalSolved =
    submitStats.acSubmissionNum?.reduce((sum, stat) => sum + stat.count, 0) || 0
  const totalAttempts =
    submitStats.totalSubmissionNum?.reduce(
      (sum, stat) => sum + stat.count,
      0,
    ) || 0
  const successRate =
    totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 100) : 0

  // Get difficulty breakdown
  const easyCount =
    submitStats.acSubmissionNum?.find((stat) => stat.difficulty === 'Easy')
      ?.count || 0
  const mediumCount =
    submitStats.acSubmissionNum?.find((stat) => stat.difficulty === 'Medium')
      ?.count || 0
  const hardCount =
    submitStats.acSubmissionNum?.find((stat) => stat.difficulty === 'Hard')
      ?.count || 0

  // Analyze language preferences if available
  const topLanguages =
    languages.length > 0
      ? languages
          .sort((a, b) => b.problemsSolved - a.problemsSolved)
          .slice(0, 3)
          .map((lang) => lang.languageName)
          .join(', ')
      : 'Unknown languages'

  // Create weakness analysis based on difficulty distribution
  let weaknessAnalysis = 'all areas'
  if (hardCount === 0 && mediumCount < 5) {
    weaknessAnalysis = 'anything beyond easy problems'
  } else if (hardCount < 3) {
    weaknessAnalysis = 'hard problems and complex algorithms'
  } else if (easyCount > mediumCount * 3) {
    weaknessAnalysis = 'progressing beyond comfort zone'
  }

  // Skills analysis
  const skillsList = profile.skillTags?.slice(0, 5)?.join(', ') || 'None listed'

  return {
    username: platformResponse.username,
    problemsSolved: totalSolved,
    skills: skillsList,
    ranking: profile.ranking || 'Unranked (probably for good reason)',
    languages: topLanguages,
    weakestAreas: weaknessAnalysis,
    submissionRatio: successRate,
    easyCount,
    mediumCount,
    hardCount,
    badges: badges.length || 0,
    hasRealName: !!(profile.realName && profile.realName.trim()),
    hasAboutMe: !!(profile.aboutMe && profile.aboutMe.trim()),
    difficultyRatio:
      totalSolved > 0
        ? `${Math.round((easyCount / totalSolved) * 100)}% easy`
        : '0% solved',
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ message: 'Method not allowed', success: false })
  }

  const startTime = Date.now()
  console.log('Starting enhanced roast generation...')

  try {
    let { username, platform } = req.body

    if (!username) {
      return res
        .status(400)
        .json({ message: 'Username is required', success: false })
    }

    platform = platform || 'leetcode'

    if (!HUGGING_FACE_API_KEY) {
      return res.status(500).json({
        message: 'Hugging Face API key not configured',
        success: false,
      })
    }

    // 1️⃣ Fetch LeetCode data with progressive fallback
    const leetcodeStartTime = Date.now()
    let platformResponse = null
    let queryUsed = 'base'

    const leetcodeController = new AbortController()
    const leetcodeTimeout = setTimeout(() => leetcodeController.abort(), 5000)

    try {
      // First try the enhanced query
      console.log('Trying enhanced LeetCode query...')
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

      // If enhanced query fails or returns error, try base query
      if (data.errors || !data.data?.matchedUser) {
        console.log('Enhanced query failed, trying base query...')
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
        queryUsed = 'base'
      } else {
        queryUsed = 'enhanced'
      }

      clearTimeout(leetcodeTimeout)
      platformResponse = data.data?.matchedUser

      console.log(
        `LeetCode fetch (${queryUsed}): ${Date.now() - leetcodeStartTime}ms`,
      )

      if (!platformResponse) {
        return res
          .status(404)
          .json({ message: 'User not found on LeetCode', success: false })
      }
    } catch (leetcodeError) {
      clearTimeout(leetcodeTimeout)
      console.error('LeetCode fetch failed:', leetcodeError.message)
      return res
        .status(404)
        .json({ message: 'Failed to fetch LeetCode profile', success: false })
    }

    // 2️⃣ Analyze user data for creative insights
    const userData = analyzeUserData(platformResponse)

    // 3️⃣ Generate unique roast with varied prompts
    const aiStartTime = Date.now()

    // Randomly select a roast template for variety
    const randomTemplate =
      ROAST_TEMPLATES[Math.floor(Math.random() * ROAST_TEMPLATES.length)]
    const roastPrompt = generateCreativePrompt(userData, randomTemplate)

    let roast = null

    // Try fast models with enhanced parameters for creativity
    for (const modelName of [
      MODEL_NAME,
      ...FAST_MODELS.filter((m) => m !== MODEL_NAME),
    ]) {
      try {
        const modelURL = `https://api-inference.huggingface.co/models/${modelName}`

        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 10000) // Increased timeout for quality

        const roastResponse = await fetch(modelURL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: roastPrompt,
            parameters: {
              max_length: 150, // Longer for more creative roasts
              temperature: 1.2, // Higher temperature for more randomness
              do_sample: true,
              top_p: 0.9, // Allow more diverse token selection
              top_k: 50, // Increase vocabulary variety
              repetition_penalty: 1.3, // Stronger penalty to avoid repetition
              pad_token_id: 50256,
              typical_p: 0.95, // Add typical sampling for more natural text
            },
          }),
          signal: controller.signal,
        })

        clearTimeout(timeout)

        if (roastResponse.ok) {
          const roastData = await roastResponse.json()

          if (
            !roastData.error &&
            roastData.length > 0 &&
            roastData[0].generated_text
          ) {
            let generatedText = roastData[0].generated_text
              .replace(roastPrompt, '')
              .trim()

            // Enhanced text cleaning
            if (generatedText && generatedText.length > 20) {
              // Remove repetitive phrases and clean up
              const sentences = generatedText
                .split(/[.!?]+/)
                .filter((s) => s.trim().length > 10)
                .slice(0, 3) // Take first 3 good sentences

              if (sentences.length > 0) {
                roast = sentences.join('. ').trim()
                if (!roast.match(/[.!?]$/)) {
                  roast += '! 💀'
                }

                console.log(
                  `AI generation success with ${modelName} using ${randomTemplate}: ${
                    Date.now() - aiStartTime
                  }ms`,
                )
                break
              }
            }
          }
        }
      } catch (modelError) {
        console.log(`Model ${modelName} failed: ${modelError.message}`)
        continue
      }
    }

    // 4️⃣ Enhanced fallback roasts with real data
    if (!roast || roast.length < 20) {
      const enhancedFallbacks = [
        `${userData.username}, ${userData.problemsSolved} problems with ${userData.difficultyRatio}? That's not problem-solving, that's problem-avoiding! Your ${userData.submissionRatio}% success rate shows even easy problems challenge you! 💀🧠`,

        `Analyzing ${userData.username}: ${userData.easyCount} easy, ${userData.mediumCount} medium, ${userData.hardCount} hard problems. That breakdown screams "I gave up on growth!" Your weakness in ${userData.weakestAreas} is just the beginning! 🚩📉`,

        `${userData.username} flexing ${userData.badges} badges and ${userData.problemsSolved} problems like it matters! When ${userData.difficultyRatio} and you avoid ${userData.weakestAreas}, you're not a programmer - you're a participation trophy collector! 🏆🤡`,

        `Breaking: ${userData.username} solved ${userData.hardCount} hard problems out of ${userData.problemsSolved} total. That's not skill development, that's comfort zone camping! Your ${userData.languages} preference shows consistently poor judgment! 🏕️💩`,

        `${userData.username}'s coding journey: ${userData.submissionRatio}% success rate, ranked "${userData.ranking}", avoiding ${userData.weakestAreas}. That's not a learning curve, that's a learning plateau! Even coding bootcamps are embarrassed! 📊😬`,

        `${userData.username} listing "${userData.skills}" as skills but only ${userData.hardCount} hard problems solved? That's like claiming to be Gordon Ramsay but only making instant noodles! Your algorithm knowledge has more gaps than your teeth! 🍜🦷`,
      ]

      roast =
        enhancedFallbacks[Math.floor(Math.random() * enhancedFallbacks.length)]
      console.log(`Used enhanced fallback roast (${randomTemplate} style)`)
    }

    console.log(`Total AI generation: ${Date.now() - aiStartTime}ms`)

    // 5️⃣ Database operations (fire and forget)
    setImmediate(async () => {
      try {
        let user = await prisma.user.findUnique({
          where: { username_platform: { username, platform } },
        })

        const roastData = {
          text: roast,
          metadata: {
            template: randomTemplate,
            problemsSolved: userData.problemsSolved,
            successRate: userData.submissionRatio,
            generatedAt: new Date().toISOString(),
          },
        }

        if (!user) {
          await prisma.user.create({
            data: {
              username,
              platform,
              roasts: { create: roastData },
            },
          })
        } else {
          await prisma.roast.create({
            data: { ...roastData, userId: user.id },
          })
        }
      } catch (dbError) {
        console.error('DB error (non-blocking):', dbError.message)
      }
    })

    const totalTime = Date.now() - startTime
    console.log(`Total enhanced request time: ${totalTime}ms`)

    return res.status(200).json({
      success: true,
      roast,
      responseTime: totalTime,
      metadata: {
        template: randomTemplate,
        queryUsed: queryUsed,
        dataPoints: Object.keys(userData).length,
        userRanking: userData.ranking,
        successRate: userData.submissionRatio,
        difficultyBreakdown: `${userData.easyCount}E/${userData.mediumCount}M/${userData.hardCount}H`,
      },
    })
  } catch (err) {
    console.error('Handler error:', err)
    return res.status(500).json({
      message: 'Internal server error',
      success: false,
      responseTime: Date.now() - startTime,
    })
  }
}
