import { prisma } from '@/config/prismaClient'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res
      .status(405)
      .json({ message: 'Method not allowed', success: false })
  }

  try {
    const users = await prisma.user.findMany()
    const roasts = await prisma.roast.findMany()

    return res
      .status(200)
      .json({ users: users.length, roasts: roasts.length, success: true })
  } catch (err) {
    return res.status(500).json({ message: err.message, success: false })
  }
}
