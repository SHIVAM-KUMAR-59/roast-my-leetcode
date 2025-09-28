import { prisma } from '@/config/prismaClient'

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql'
const HUGGING_FACE_API_KEY = process.env.HUGGING_FACE_API_KEY

// Fastest models only - prioritized by speed
const FAST_MODELS = [
  'gpt2', // Fastest, most reliable
  'openai-community/gpt2', // Backup
]

const MODEL_NAME = process.env.HUGGING_FACE_MODEL_NAME || FAST_MODELS[0]

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ message: 'Method not allowed', success: false })
  }

  const startTime = Date.now()
  console.log('Starting roast generation...')

  try {
    let { username, platform } = req.body

    if (!username) {
      return res
        .status(400)
        .json({ message: 'Username is required', success: false })
    }

    platform = platform || 'leetcode'

    if (!HUGGING_FACE_API_KEY) {
      return res
        .status(500)
        .json({
          message: 'Hugging Face API key not configured',
          success: false,
        })
    }

    // 1️⃣ Fetch LeetCode data with timeout
    const leetcodeStartTime = Date.now()
    let platformResponse = null

    const leetcodeController = new AbortController()
    const leetcodeTimeout = setTimeout(() => leetcodeController.abort(), 3000) // 3s timeout

    try {
      const query = `
        query userPublicProfile($username: String!) {
          matchedUser(username: $username) {
            username
            profile {
              realName
              aboutMe
              skillTags
            }
            submitStats {
              acSubmissionNum {
                difficulty
                count
              }
            }
          }
        }
      `

      const response = await fetch(LEETCODE_GRAPHQL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { username } }),
        signal: leetcodeController.signal,
      })

      clearTimeout(leetcodeTimeout)
      const data = await response.json()
      platformResponse = data.data?.matchedUser

      console.log(`LeetCode fetch: ${Date.now() - leetcodeStartTime}ms`)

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

    // 2️⃣ Generate AI roast with optimized prompt and parameters
    const aiStartTime = Date.now()
    const problemsSolved =
      platformResponse.submitStats.acSubmissionNum[0]?.count || 0
    const skills =
      platformResponse.profile?.skillTags?.slice(0, 3)?.join(', ') ||
      'None listed'
    const realName = platformResponse.profile?.realName || 'Anonymous'

    // Brutal, optimized prompt for maximum savagery
    const roastPrompt = `Roast this programmer brutally: ${username} solved ${problemsSolved} LeetCode problems, skills: ${skills}. Be savage, witty, and merciless:`

    let roast = null

    // Try fast models with aggressive timeout
    for (const modelName of [
      MODEL_NAME,
      ...FAST_MODELS.filter((m) => m !== MODEL_NAME),
    ]) {
      try {
        const modelURL = `https://api-inference.huggingface.co/models/${modelName}`

        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 8000) // Aggressive 8s timeout

        const roastResponse = await fetch(modelURL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: roastPrompt,
            parameters: {
              max_length: 100, // Shorter = faster
              temperature: 0.9, // High creativity for savage roasts
              do_sample: true,
              top_p: 0.95, // Focus on high-probability savage words
              repetition_penalty: 1.1,
              pad_token_id: 50256,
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

            // Clean up and ensure it's savage
            if (generatedText && generatedText.length > 15) {
              // Remove any incomplete sentences at the end
              const sentences = generatedText.split(/[.!?]+/)
              if (
                sentences.length > 1 &&
                sentences[sentences.length - 1].length < 10
              ) {
                sentences.pop()
              }

              roast = sentences.join('. ').trim()
              if (
                roast &&
                !roast.endsWith('.') &&
                !roast.endsWith('!') &&
                !roast.endsWith('?')
              ) {
                roast += '!'
              }

              console.log(
                `AI generation success with ${modelName}: ${
                  Date.now() - aiStartTime
                }ms`,
              )
              break
            }
          }
        }
      } catch (modelError) {
        console.log(`Model ${modelName} failed: ${modelError.message}`)
        continue
      }
    }

    // 3️⃣ Fallback roast if AI completely fails (keep it brutal)
    if (!roast || roast.length < 15) {
      const fallbackRoasts = [
        `${username}, ${problemsSolved} problems solved? That's adorable! I've seen broken calculators with better problem-solving skills. Your code probably has more bugs than a rainforest! 🐛💀`,

        `Wow ${username}, ${problemsSolved} LeetCode problems! That's like bragging about reading ${problemsSolved} pages of a book - technically progress but embarrassingly slow! Your algorithms probably run slower than Internet Explorer! 🐌`,

        `${username} flexing ${problemsSolved} solutions like it's an achievement! Buddy, that's not a resume, that's a participation certificate! Your recursion probably causes stack overflow in real life! 💥`,

        `Breaking: ${username} solved ${problemsSolved} problems and thinks they're ready for Google! Your code reviews must be more painful than your dating life! Even HTML developers are cringing! 😬🔥`,
      ]

      roast = fallbackRoasts[Math.floor(Math.random() * fallbackRoasts.length)]
      console.log('Used fallback roast due to AI failure')
    }

    console.log(`AI generation total: ${Date.now() - aiStartTime}ms`)

    // 4️⃣ Database operations (non-blocking for speed)
    const dbStartTime = Date.now()

    // Don't wait for DB operations - fire and forget for speed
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
              roasts: { create: { text: roast } },
            },
          })
        } else {
          await prisma.roast.create({
            data: { text: roast, userId: user.id },
          })
        }
        console.log(`DB operations: ${Date.now() - dbStartTime}ms`)
      } catch (dbError) {
        console.error('DB error (non-blocking):', dbError.message)
      }
    })

    const totalTime = Date.now() - startTime
    console.log(`Total request time: ${totalTime}ms`)

    // 5️⃣ Return response immediately
    return res.status(200).json({
      success: true,
      roast,
      responseTime: totalTime,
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
