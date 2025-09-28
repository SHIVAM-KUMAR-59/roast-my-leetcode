import { prisma } from '@/lib/prisma'

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql'
const MODEL_NAME = process.env.HUGGING_FACE_MODEL_NAME
const HUGGINGFACE_API = `https://api-inference.huggingface.co/models/${MODEL_NAME}`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ message: 'Method not allowed', success: false })
  }

  try {
    let { username, platform } = req.body

    if (!username) {
      return res
        .status(400)
        .json({ message: 'Username is required', success: false })
    }

    if (!platform) {
      platform = 'leetcode'
    }

    // 1️⃣ Fetch from LeetCode
    let platformResponse = null
    if (platform === 'leetcode') {
      const query = `
        query userPublicProfile($username: String!) {
          matchedUser(username: $username) {
            username
            profile {
              realName
              aboutMe
              countryName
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
        body: JSON.stringify({
          query,
          variables: { username },
        }),
      })

      const data = await response.json()
      platformResponse = data.data?.matchedUser

      if (!platformResponse) {
        return res
          .status(404)
          .json({ message: 'User not found', success: false })
      }
    }

    // 2️⃣ Send to Hugging Face API
    const roastPrompt = `
      Roast this LeetCode user:
      Username: ${platformResponse.username}
      Real Name: ${platformResponse.profile?.realName || 'N/A'}
      About Me: ${platformResponse.profile?.aboutMe || 'N/A'}
      Skills: ${platformResponse.profile?.skillTags?.join(', ') || 'N/A'}
      Problems Solved: ${platformResponse.submitStats.acSubmissionNum[0].count}
    `

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 25000)

    const roastResponse = await fetch(HUGGINGFACE_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.HUGGING_FACE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: roastPrompt }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout))

    const roastData = await roastResponse.json()
    if (roastData.error) {
      return res.status(500).json({ message: roastData.error, success: false })
    }
    const roast =
      roastData[0]?.generated_text ??
      roastData.generated_text ??
      'No roast generated, try again!'

    // Find user
    let user = await prisma.user.findUnique({
      where: { username_platform: { username, platform } },
    })

    if (!user) {
      // create user + roast
      user = await prisma.user.create({
        data: {
          username,
          platform,
          roasts: {
            create: { text: roast },
          },
        },
      })
    } else {
      // just add a new roast entry
      await prisma.roast.create({
        data: {
          text: roast,
          userId: user.id,
        },
      })
    }

    // 4️⃣ Send back response
    return res.status(200).json({ success: true, roast })
  } catch (err) {
    console.error(err)
    return res
      .status(500)
      .json({ message: 'Internal server error', success: false })
  }
}
