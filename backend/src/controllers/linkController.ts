import { Request, Response } from "express";
import { nanoid } from "nanoid";
import { Prisma } from "@prisma/client";

import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

const SHORT_CODE_LENGTH = 8;

async function generateUniqueShortCode(): Promise<string> {
  let attempts = 0;
  const maxAttempts = 5;
  while (attempts < maxAttempts) {
    const code = nanoid(SHORT_CODE_LENGTH);
    const existing = await prisma.link.findUnique({ where: { shortCode: code } });
    if (!existing) return code;
    attempts += 1;
  }
  return nanoid(SHORT_CODE_LENGTH + 4);
}

export const createLink = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { originalUrl } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!originalUrl) {
      res.status(400).json({ error: "originalUrl is required" });
      return;
    }

    let url: URL;
    try {
      url = new URL(originalUrl);
    } catch {
      res.status(400).json({ error: "Invalid URL" });
      return;
    }

    const shortCode = await generateUniqueShortCode();

    const link = await prisma.link.create({
      data: {
        originalUrl: url.toString(),
        shortCode,
        userId,
      },
      select: {
        id: true,
        originalUrl: true,
        shortCode: true,
        clicks: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(201).json(link);
  } catch (err) {
    res.status(500).json({ error: "Failed to create short link" });
  }
};

export const listLinks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const links = await prisma.link.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        originalUrl: true,
        shortCode: true,
        clicks: true,
        createdAt: true,
        updatedAt: true,
        clickStats: {
          select: { date: true, count: true },
          orderBy: { date: "asc" },
        },
        _count: {
          select: { clickStats: true },
        },
      },
    });

    res.json(links);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch links" });
  }
};

export const getLinkStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { shortCode } = req.params;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const link = await prisma.link.findFirst({
      where: { shortCode, userId },
      select: {
        id: true,
        shortCode: true,
        originalUrl: true,
        clicks: true,
        clickStats: {
          select: { date: true, count: true },
          orderBy: { date: "asc" },
        },
      },
    });

    if (!link) {
      res.status(404).json({ error: "Link not found" });
      return;
    }

    res.json(link);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch link stats" });
  }
};

export const modifyLink = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { originalUrl } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!originalUrl) {
      res.status(400).json({ error: "originalUrl is required" });
      return;
    }

    let url: URL;
    try {
      url = new URL(originalUrl);
    } catch {
      res.status(400).json({ error: "Invalid URL" });
      return;
    }

    const link = await prisma.link.findFirst({
      where: { id, userId },
    });

    if (!link) {
      res.status(404).json({ error: "Link not found" });
      return;
    }

    const updated = await prisma.link.update({
      where: { id },
      data: { originalUrl: url.toString() },
      select: {
        id: true,
        originalUrl: true,
        shortCode: true,
        clicks: true,
        updatedAt: true,
      },
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to modify link" });
  }
};

export const redirectLink = async (req: Request, res: Response): Promise<void> => {
  try {
    const { shortCode } = req.params;

    const link = await prisma.link.findUnique({
      where: { shortCode },
    });

    if (!link) {
      res.status(404).json({ error: "Short link not found" });
      return;
    }

    const today = new Date();
    const todayDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );

    await prisma.$transaction([
      prisma.link.update({
        where: { id: link.id },
        data: { clicks: { increment: 1 } },
      }),
      prisma.clickStat.upsert({
        where: { linkId_date: { linkId: link.id, date: todayDate } },
        update: { count: { increment: 1 } },
        create: { linkId: link.id, date: todayDate, count: 1 },
      }),
    ]);

    res.redirect(link.originalUrl);
  } catch (err) {
    res.status(500).json({ error: "Redirect failed" });
  }
};
