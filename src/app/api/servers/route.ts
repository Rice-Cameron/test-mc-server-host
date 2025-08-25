import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mcServerManager } from "@/lib/docker";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        servers: {
          include: {
            plan: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user.servers);
  } catch (error) {
    console.error("Failed to fetch servers:", error);
    return NextResponse.json(
      { error: "Failed to fetch servers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, planId, version = "1.20.1" } = await req.json();

    if (!name || !planId) {
      return NextResponse.json(
        { error: "Name and plan ID are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        subscriptions: {
          where: { status: "ACTIVE" },
          include: { plan: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    // Check if user has active subscription for this plan
    const hasActiveSub = user.subscriptions.some(sub => sub.planId === planId);
    if (!hasActiveSub) {
      return NextResponse.json(
        { error: "No active subscription for this plan" },
        { status: 403 }
      );
    }

    // Find available port (simple implementation)
    const existingServers = await prisma.minecraftServer.findMany({
      where: { port: { not: null } },
      select: { port: true },
    });
    const usedPorts = existingServers.map(s => s.port).filter(Boolean);
    let availablePort = 25566;
    while (usedPorts.includes(availablePort)) {
      availablePort++;
    }

    const server = await prisma.minecraftServer.create({
      data: {
        name,
        userId: user.id,
        planId,
        version,
        port: availablePort,
        status: "STOPPED",
      },
      include: {
        plan: true,
      },
    });

    // Create Docker container
    try {
      const containerId = await mcServerManager.createServer(server.id, {
        name: server.name,
        memory: plan.memory,
        port: availablePort,
        version,
        maxPlayers: plan.maxPlayers,
      });

      await prisma.minecraftServer.update({
        where: { id: server.id },
        data: { containerId },
      });
    } catch (error) {
      // Clean up database entry if Docker creation fails
      await prisma.minecraftServer.delete({ where: { id: server.id } });
      throw error;
    }

    return NextResponse.json(server);
  } catch (error) {
    console.error("Failed to create server:", error);
    return NextResponse.json(
      { error: "Failed to create server" },
      { status: 500 }
    );
  }
}