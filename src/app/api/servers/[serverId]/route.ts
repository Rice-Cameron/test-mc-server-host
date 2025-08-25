import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mcServerManager } from "@/lib/docker";

export async function GET(
  req: NextRequest,
  { params }: { params: { serverId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const server = await prisma.minecraftServer.findFirst({
      where: {
        id: params.serverId,
        userId: user.id,
      },
      include: {
        plan: true,
      },
    });

    if (!server) {
      return NextResponse.json({ error: "Server not found" }, { status: 404 });
    }

    // Get live status from Docker
    const dockerStatus = await mcServerManager.getServerStatus(server.id);
    
    // Update database status if different
    const dbStatus = mapDockerStatusToDbStatus(dockerStatus);
    if (dbStatus !== server.status) {
      await prisma.minecraftServer.update({
        where: { id: server.id },
        data: { status: dbStatus },
      });
      server.status = dbStatus;
    }

    return NextResponse.json(server);
  } catch (error) {
    console.error("Failed to fetch server:", error);
    return NextResponse.json(
      { error: "Failed to fetch server" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { serverId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const server = await prisma.minecraftServer.findFirst({
      where: {
        id: params.serverId,
        userId: user.id,
      },
    });

    if (!server) {
      return NextResponse.json({ error: "Server not found" }, { status: 404 });
    }

    switch (action) {
      case "start":
        await mcServerManager.startServer(server.id);
        await prisma.minecraftServer.update({
          where: { id: server.id },
          data: { status: "STARTING" },
        });
        break;
      
      case "stop":
        await mcServerManager.stopServer(server.id);
        await prisma.minecraftServer.update({
          where: { id: server.id },
          data: { status: "STOPPING" },
        });
        break;
      
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to control server:", error);
    return NextResponse.json(
      { error: "Failed to control server" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { serverId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const server = await prisma.minecraftServer.findFirst({
      where: {
        id: params.serverId,
        userId: user.id,
      },
    });

    if (!server) {
      return NextResponse.json({ error: "Server not found" }, { status: 404 });
    }

    // Delete Docker container
    try {
      await mcServerManager.deleteServer(server.id);
    } catch (error) {
      console.error("Failed to delete Docker container:", error);
      // Continue with database cleanup even if Docker cleanup fails
    }

    // Delete from database
    await prisma.minecraftServer.delete({
      where: { id: server.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete server:", error);
    return NextResponse.json(
      { error: "Failed to delete server" },
      { status: 500 }
    );
  }
}

function mapDockerStatusToDbStatus(dockerStatus: string) {
  switch (dockerStatus) {
    case "running":
      return "RUNNING";
    case "exited":
    case "dead":
      return "STOPPED";
    case "created":
      return "STARTING";
    default:
      return "ERROR";
  }
}