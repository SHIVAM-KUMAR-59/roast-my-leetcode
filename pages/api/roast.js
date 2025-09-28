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

// Dynamic prompt building blocks for maximum variety
const ROAST_STYLES = [
  'brutally savage',
  'hilariously roast',
  'mercilessly mock',
  'creatively destroy',
  'savagely criticize',
  'comedically obliterate',
  'ruthlessly demolish',
  'viciously tear apart',
  'cleverly annihilate',
  'harshly ridicule',
  'devastatingly critique',
  'brutally expose',
]

const ROAST_ANGLES = [
  'coding incompetence',
  'algorithmic weakness',
  'problem-solving failures',
  'skill delusions',
  'programming mediocrity',
  'technical inadequacy',
  'learning stagnation',
  'comfort zone addiction',
  'challenge avoidance',
  'growth resistance',
  'difficulty denial',
  'progression paralysis',
  'skill inflation',
  'competency confusion',
  'mastery misconception',
  'expertise exaggeration',
]

const ROAST_CONTEXTS = [
  'like a disappointed tech interviewer',
  'as a coding bootcamp dropout',
  'like a failed software engineer',
  'as someone who gave up on growth',
  'like a coding tutorial victim',
  'as an algorithm avoider',
  'like a perpetual beginner',
  'as a complexity coward',
  'like a skill collector without depth',
  'as a badge hoarder',
  'like a ranking obsessed amateur',
  'as a problem picker not solver',
]

const ROAST_STRUCTURES = [
  "Analyze {username}'s pathetic stats: {stats}. Now {style} their {angle} {context}:",
  '{context}, {style} {username} who thinks {stats} makes them skilled. Target their {angle}:',
  '{style} {username} {context} - they have {stats}. Focus on their {angle} with no mercy:',
  '{username} {context} with these embarrassing numbers: {stats}. {style} their {angle} creatively:',
  'Programming roast for {username}: {stats} screams mediocrity. {style} them about their {angle}:',
  'Coding reality check: {username} has {stats}. {style} their {angle} {context} with brutal honesty:',
  'Technical assessment of {username}: {stats} reveals their {angle}. {style} them {context}:',
  "{username}'s coding journey analysis: {stats}. Time to {style} their {angle} {context}:",
]

const DATA_PERSPECTIVES = [
  '{problemsSolved} total problems with {difficultyRatio} and {submissionRatio}% success rate',
  '{easyCount} easy, {mediumCount} medium, {hardCount} hard problems - clearly avoiding challenges',
  'ranked "{ranking}" with {badges} badges but weakness in {weakestAreas}',
  '{submissionRatio}% success rate using {languages} for mostly easy problems',
  '{problemsSolved} problems solved, {difficultyRatio}, skilled in {skills}',
  "{hardCount} hard problems out of {problemsSolved} total - that's embarrassing",
  '{badges} badges collected but still struggles with {weakestAreas}',
  '{languages} preference with {easyCount}/{mediumCount}/{hardCount} difficulty distribution',
]

// Calculate similarity between two strings (simple word overlap)
function calculateSimilarity(text1, text2) {
  const words1 = text1.toLowerCase().match(/\w+/g) || []
  const words2 = text2.toLowerCase().match(/\w+/g) || []
  const set1 = new Set(words1)
  const set2 = new Set(words2)
  const intersection = new Set([...set1].filter((x) => set2.has(x)))
  const union = new Set([...set1, ...set2])
  return intersection.size / union.size
}

// Check if generated roast is too similar to recent ones
function isTooSimilar(newRoast, recentRoasts, threshold = 0.4) {
  return recentRoasts.some(
    (recent) => calculateSimilarity(newRoast, recent.text) > threshold,
  )
}

// Generate completely unique prompt with timestamp and random elements
function generateUniquePrompt(userData, recentRoasts) {
  const timestamp = Date.now()
  const randomSeed = Math.floor(Math.random() * 1000000)

  // Use timestamp and random seed to ensure different combinations
  const styleIndex = (timestamp + randomSeed) % ROAST_STYLES.length
  const angleIndex = (timestamp + randomSeed + 17) % ROAST_ANGLES.length
  const contextIndex = (timestamp + randomSeed + 31) % ROAST_CONTEXTS.length
  const structureIndex = (timestamp + randomSeed + 47) % ROAST_STRUCTURES.length
  const dataIndex = (timestamp + randomSeed + 71) % DATA_PERSPECTIVES.length

  const style = ROAST_STYLES[styleIndex]
  const angle = ROAST_ANGLES[angleIndex]
  const context = ROAST_CONTEXTS[contextIndex]
  const structure = ROAST_STRUCTURES[structureIndex]
  const dataTemplate = DATA_PERSPECTIVES[dataIndex]

  // Fill in data template
  const stats = dataTemplate
    .replace('{problemsSolved}', userData.problemsSolved)
    .replace('{difficultyRatio}', userData.difficultyRatio)
    .replace('{submissionRatio}', userData.submissionRatio)
    .replace('{easyCount}', userData.easyCount)
    .replace('{mediumCount}', userData.mediumCount)
    .replace('{hardCount}', userData.hardCount)
    .replace('{ranking}', userData.ranking)
    .replace('{badges}', userData.badges)
    .replace('{weakestAreas}', userData.weakestAreas)
    .replace('{languages}', userData.languages)
    .replace('{skills}', userData.skills)

  // Create final prompt with all variables filled
  const prompt = structure
    .replace('{username}', userData.username)
    .replace('{style}', style)
    .replace('{angle}', angle)
    .replace('{context}', context)
    .replace('{stats}', stats)

  return {
    prompt,
    signature: `${styleIndex}-${angleIndex}-${contextIndex}-${structureIndex}-${dataIndex}-${randomSeed}`,
  }
}

// Enhanced fallback generator with extreme variety
function generateAdvancedFallback(userData, signature) {
  const {
    username,
    problemsSolved,
    difficultyRatio,
    submissionRatio,
    easyCount,
    mediumCount,
    hardCount,
    badges,
    weakestAreas,
    languages,
    ranking,
    skills,
  } = userData

  // Use signature to select fallback style
  const signatureParts = signature.split('-').map(Number)
  const fallbackIndex = signatureParts.reduce((a, b) => a + b, 0) % 20

  const advancedFallbacks = [
    `${username}, your coding journey is like a sad movie: ${problemsSolved} problems, ${difficultyRatio}, but you're still afraid of ${weakestAreas}! That ${submissionRatio}% success rate screams "I give up easily!" Even my grandmother's calculator has better problem-solving skills!`,

    `Breaking: Local developer ${username} thinks ${hardCount} hard problems makes them elite! With ${easyCount} easy problems dominating their profile, they're basically the participation trophy of programming. ${languages} can't save you from algorithmic embarrassment!`,

    `${username}'s technical resume: ${problemsSolved} problems solved (mostly baby-level), ranked "${ranking}", ${badges} badges of mediocrity. Your weakness in ${weakestAreas} is just the tip of the iceberg! I've seen coding bootcamp dropouts with more ambition!`,

    `Alert: ${username} discovered the easy problem section and never left! ${easyCount} easy vs ${hardCount} hard problems tells the whole story. That ${submissionRatio}% success rate? Even random guessing would be more impressive!`,

    `${username}'s programming analysis: ${difficultyRatio} and thinks listing "${skills}" makes them skilled! Using ${languages} for simple problems is like claiming to be a chef because you can microwave instant noodles!`,

    `Roast diagnosis for ${username}: Terminal comfort zone syndrome! ${problemsSolved} problems but runs from anything harder than FizzBuzz. ${badges} badges can't hide the fact that ${weakestAreas} makes you panic!`,

    `${username} flexing ${badges} badges like they mean something! With ${hardCount} hard problems and ${submissionRatio}% success rate, you're the coding equivalent of a motivational poster - looks impressive but accomplishes nothing meaningful!`,

    `Professional assessment: ${username} has ${problemsSolved} problems under their belt but the difficulty breakdown is embarrassing! ${difficultyRatio} screams "I peaked in tutorials!" Your ${languages} preference shows consistently poor judgment!`,

    `${username}'s coding reality check: Ranked "${ranking}" with a profile that screams amateur hour! ${easyCount} easy problems, ${mediumCount} medium problems, ${hardCount} hard problems - that's not growth, that's stagnation with statistics!`,

    `Technical confession time: ${username} thinks ${submissionRatio}% success rate is impressive when it's mostly easy problems! Your struggle with ${weakestAreas} is visible from space! Even Stack Overflow is embarrassed for you!`,

    `${username}, your coding stats read like a cautionary tale: ${problemsSolved} problems solved but ${difficultyRatio}. Using ${languages} doesn't make you a polyglot when you can't handle basic algorithms!`,

    `Programming intervention needed: ${username} has ${badges} badges but avoids ${weakestAreas} like it's toxic waste! That ${easyCount}/${mediumCount}/${hardCount} split shows someone who gave up on intellectual growth years ago!`,

    `${username}'s developer journey: Started coding, solved ${easyCount} easy problems, got comfortable, forgot to grow. Now sits at ${submissionRatio}% success rate wondering why leetcode feels impossible!`,

    `Code quality assessment: ${username} lists "${skills}" as skills but has the problem-solving pattern of someone who learned programming from YouTube shorts! ${hardCount} hard problems? That's not even trying!`,

    `${username}, congratulations on discovering the easiest 20% of programming! With ${difficultyRatio} and weakness in ${weakestAreas}, you've mastered the art of intellectual cowardice!`,

    `Brutal honesty time: ${username} thinks ${problemsSolved} problems makes them experienced! That ${submissionRatio}% success rate on mostly baby problems is like bragging about winning at tic-tac-toe against toddlers!`,

    `${username}'s technical profile screams "peaked early, stayed there!" ${badges} badges of participation, ranked "${ranking}" in the land of the perpetually confused. Your ${languages} skills are as shallow as your problem selection!`,

    `Reality check for ${username}: ${easyCount} easy problems vs ${hardCount} hard problems isn't just statistics - it's a character assessment! Your avoidance of ${weakestAreas} shows you've chosen comfort over competence!`,

    `${username}, your coding journey is the programming equivalent of never leaving the kiddie pool! ${problemsSolved} problems solved, ${difficultyRatio}, but complexity makes you run faster than bad code at runtime!`,

    `Final verdict on ${username}: ${submissionRatio}% success rate using ${languages} for elementary problems while listing "${skills}" as expertise. That's not programming - that's professional procrastination with syntax highlighting!`,
  ]

  return advancedFallbacks[fallbackIndex]
}

function analyzeUserData(platformResponse) {
  const profile = platformResponse.profile || {}
  const submitStats = platformResponse.submitStats || {}
  const languages = platformResponse.languageProblemCount || []
  const badges = platformResponse.badges || []

  // 1️⃣ Total solved by difficulty
  const easyCount =
    submitStats.acSubmissionNum?.find((stat) => stat.difficulty === 'Easy')
      ?.count || 0
  const mediumCount =
    submitStats.acSubmissionNum?.find((stat) => stat.difficulty === 'Medium')
      ?.count || 0
  const hardCount =
    submitStats.acSubmissionNum?.find((stat) => stat.difficulty === 'Hard')
      ?.count || 0

  const totalSolved = easyCount + mediumCount + hardCount

  // 2️⃣ Total attempts
  const totalAttempts =
    submitStats.totalSubmissionNum?.reduce(
      (sum, stat) => sum + stat.count,
      0,
    ) || totalSolved

  const successRate =
    totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 100) : 0

  // 3️⃣ Language analysis
  const topLanguages =
    languages.length > 0
      ? languages
          .sort((a, b) => b.problemsSolved - a.problemsSolved)
          .slice(0, 3)
          .map((lang) => lang.languageName)
          .join(', ')
      : 'Unknown languages'

  // 4️⃣ Weakness analysis
  let weaknessAnalysis = 'all areas'
  if (hardCount === 0 && mediumCount < 5) {
    weaknessAnalysis = 'anything beyond easy problems'
  } else if (hardCount < 3) {
    weaknessAnalysis = 'hard problems and complex algorithms'
  } else if (easyCount > mediumCount * 3) {
    weaknessAnalysis = 'progressing beyond comfort zone'
  }

  // 5️⃣ Skills analysis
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

    // 1️⃣ Fetch recent roasts for similarity checking
    let recentRoasts = []
    try {
      recentRoasts = await prisma.roast.findMany({
        where: {
          user: { username, platform },
        },
        orderBy: { createdAt: 'desc' },
        take: 20, // Check more roasts for better uniqueness
        select: { text: true },
      })
    } catch (dbError) {
      console.log('DB query failed, proceeding without recent roasts check')
    }

    // 2️⃣ Fetch LeetCode data
    const leetcodeStartTime = Date.now()
    let platformResponse = null
    let queryUsed = 'base'

    const leetcodeController = new AbortController()
    const leetcodeTimeout = setTimeout(() => leetcodeController.abort(), 5000)

    try {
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

    // 3️⃣ Analyze user data
    const userData = analyzeUserData(platformResponse)

    // 4️⃣ Generate unique roast with multiple attempts for uniqueness
    const aiStartTime = Date.now()
    let roast = null
    let attempts = 0
    const maxAttempts = 5

    while (!roast && attempts < maxAttempts) {
      attempts++

      // Generate unique prompt
      const { prompt, signature } = generateUniquePrompt(userData, recentRoasts)
      console.log(`Attempt ${attempts} with signature: ${signature}`)

      // Try AI generation
      for (const modelName of [
        MODEL_NAME,
        ...FAST_MODELS.filter((m) => m !== MODEL_NAME),
      ]) {
        try {
          const modelURL = `https://api-inference.huggingface.co/models/${modelName}`

          const controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 8000)

          const roastResponse = await fetch(modelURL, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              inputs: prompt,
              parameters: {
                max_length: 160,
                temperature: 1.4 + attempts * 0.1, // Increase randomness with each attempt
                do_sample: true,
                top_p: 0.8 - attempts * 0.05, // Adjust diversity
                top_k: 70 + attempts * 10,
                repetition_penalty: 1.5 + attempts * 0.1,
                pad_token_id: 50256,
                typical_p: 0.85,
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
                .replace(prompt, '')
                .trim()

              if (generatedText && generatedText.length > 25) {
                const sentences = generatedText
                  .split(/[.!?]+/)
                  .filter((s) => s.trim().length > 15)
                  .slice(0, 3)

                if (sentences.length > 0) {
                  let candidateRoast = sentences.join('. ').trim()
                  if (!candidateRoast.match(/[.!?]$/)) {
                    candidateRoast += '!'
                  }

                  // Check similarity with recent roasts
                  if (!isTooSimilar(candidateRoast, recentRoasts)) {
                    roast = candidateRoast
                    console.log(
                      `AI generation success with ${modelName} (attempt ${attempts}): ${
                        Date.now() - aiStartTime
                      }ms`,
                    )
                    break
                  } else {
                    console.log(
                      `Generated roast too similar to recent ones, trying again...`,
                    )
                  }
                }
              }
            }
          }
        } catch (modelError) {
          console.log(`Model ${modelName} failed: ${modelError.message}`)
          continue
        }
      }

      if (roast) break
    }

    // 5️⃣ Use advanced fallback if all AI attempts failed or were too similar
    if (!roast || roast.length < 25) {
      const { signature } = generateUniquePrompt(userData, recentRoasts)
      roast = generateAdvancedFallback(userData, signature)
      console.log(`Used advanced fallback roast (attempt ${attempts})`)
    }

    console.log(`Total AI generation: ${Date.now() - aiStartTime}ms`)

    // 6️⃣ Database operations (fire and forget)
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
              roasts: {
                create: { text: roast },
              },
            },
          })
        } else {
          await prisma.roast.create({
            data: {
              text: roast,
              userId: user.id,
            },
          })
        }
      } catch (dbError) {
        console.error('DB error (non-blocking):', dbError.message)
      }
    })

    const totalTime = Date.now() - startTime
    console.log(`Total request time: ${totalTime}ms`)

    return res.status(200).json({
      success: true,
      roast,
      responseTime: totalTime,
      attemptsUsed: attempts,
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
