import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";

const router = Router();

const sendMessageSchema = z.object({
  listingId: z.coerce.number().int().positive(),
  receiverId: z.coerce.number().int().positive(),
  body: z.string().min(1).max(2000).trim(),
});

function makeThreadKey(listingId: number, a: number, b: number) {
  const [low, high] = a < b ? [a, b] : [b, a];
  return `L${listingId}_U${low}_U${high}`;
}

// List conversation threads for current user
router.get(
  "/threads",
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user!.sub;
    const allMessages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        listing: { select: { id: true, title: true, city: true, images: { take: 1 } } },
        sender: { select: { id: true, fullName: true, avatarUrl: true, isSuperhost: true } },
        receiver: { select: { id: true, fullName: true, avatarUrl: true, isSuperhost: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const threadMap = new Map<
      string,
      {
        threadKey: string;
        listing: (typeof allMessages)[number]["listing"];
        otherUser: (typeof allMessages)[number]["sender"];
        lastMessage: (typeof allMessages)[number];
        unreadCount: number;
      }
    >();

    for (const msg of allMessages) {
      const existing = threadMap.get(msg.threadKey);
      const isUnread = msg.receiverId === userId && !msg.isRead;
      if (!existing) {
        threadMap.set(msg.threadKey, {
          threadKey: msg.threadKey,
          listing: msg.listing,
          otherUser: msg.senderId === userId ? msg.receiver : msg.sender,
          lastMessage: msg,
          unreadCount: isUnread ? 1 : 0,
        });
      } else if (isUnread) {
        existing.unreadCount += 1;
      }
    }

    return sendSuccess(res, Array.from(threadMap.values()));
  })
);

// Messages inside one thread
router.get(
  "/threads/:threadKey",
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user!.sub;
    const threadKey = String(req.params.threadKey);

    const messages = await prisma.message.findMany({
      where: {
        threadKey,
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: { select: { id: true, fullName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    await prisma.message.updateMany({
      where: { threadKey, receiverId: userId, isRead: false },
      data: { isRead: true },
    });

    return sendSuccess(res, messages);
  })
);

// Send message
router.post(
  "/",
  requireAuth,
  validateBody(sendMessageSchema),
  asyncHandler(async (req, res) => {
    const { listingId, receiverId, body } = req.body as z.infer<typeof sendMessageSchema>;
    if (receiverId === req.user!.sub) {
      throw new AppError(400, "INVALID_RECIPIENT", "You cannot send a message to yourself.");
    }

    const threadKey = makeThreadKey(listingId, req.user!.sub, receiverId);
    const created = await prisma.message.create({
      data: {
        threadKey,
        listingId,
        senderId: req.user!.sub,
        receiverId,
        body,
      },
      include: {
        sender: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });
    return sendSuccess(res, { ...created, threadKey }, 201);
  })
);

export default router;
