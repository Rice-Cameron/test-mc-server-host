"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Server, 
  Play, 
  Square, 
  Trash2, 
  Plus, 
  Settings, 
  Users, 
  HardDrive,
  Cpu,
  Activity
} from "lucide-react";
import Link from "next/link";

interface MinecraftServer {
  id: string;
  name: string;
  status: "STARTING" | "RUNNING" | "STOPPING" | "STOPPED" | "ERROR";
  version: string;
  port: number;
  plan: {
    name: string;
    memory: number;
    maxPlayers: number;
    diskSpace: number;
  };
  createdAt: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [servers, setServers] = useState<MinecraftServer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (status === "authenticated") {
      fetchServers();
    }
  }, [status, router]);

  const fetchServers = async () => {
    try {
      const response = await fetch("/api/servers");
      if (response.ok) {
        const data = await response.json();
        setServers(data);
      }
    } catch (error) {
      console.error("Failed to fetch servers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleServerAction = async (serverId: string, action: "start" | "stop") => {
    try {
      const response = await fetch(`/api/servers/${serverId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (response.ok) {
        fetchServers(); // Refresh servers list
      }
    } catch (error) {
      console.error("Failed to control server:", error);
    }
  };

  const handleDeleteServer = async (serverId: string) => {
    if (!confirm("Are you sure you want to delete this server? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/servers/${serverId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchServers(); // Refresh servers list
      }
    } catch (error) {
      console.error("Failed to delete server:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "RUNNING":
        return "text-green-400";
      case "STARTING":
        return "text-yellow-400";
      case "STOPPING":
        return "text-orange-400";
      case "STOPPED":
        return "text-slate-400";
      case "ERROR":
        return "text-red-400";
      default:
        return "text-slate-400";
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-emerald-400">
              MCHostPro
            </Link>
            <div className="flex items-center gap-4">
              <span>Welcome, {session?.user?.name}</span>
              <Link
                href="/api/auth/signout"
                className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg transition-colors"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">My Servers</h1>
          <Link
            href="/dashboard/create"
            className="bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Server
          </Link>
        </div>

        {servers.length === 0 ? (
          <div className="text-center py-16">
            <Server className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No servers yet</h2>
            <p className="text-slate-400 mb-6">
              Create your first Minecraft server to get started
            </p>
            <Link
              href="/dashboard/create"
              className="bg-emerald-500 hover:bg-emerald-600 px-8 py-3 rounded-lg font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Server
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {servers.map((server) => (
              <div key={server.id} className="bg-slate-800 rounded-xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{server.name}</h3>
                    <p className="text-slate-400">Minecraft {server.version}</p>
                  </div>
                  <div className={`flex items-center gap-2 ${getStatusColor(server.status)}`}>
                    <Activity className="w-4 h-4" />
                    <span className="text-sm font-medium">{server.status}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-slate-400" />
                    <span>{server.plan.memory}MB RAM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>{server.plan.maxPlayers} players</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-slate-400" />
                    <span>{server.plan.diskSpace}GB storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-slate-400" />
                    <span>:{server.port}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  {server.status === "STOPPED" && (
                    <button
                      onClick={() => handleServerAction(server.id, "start")}
                      className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors flex-1"
                    >
                      <Play className="w-4 h-4" />
                      Start
                    </button>
                  )}
                  {(server.status === "RUNNING" || server.status === "STARTING") && (
                    <button
                      onClick={() => handleServerAction(server.id, "stop")}
                      className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors flex-1"
                    >
                      <Square className="w-4 h-4" />
                      Stop
                    </button>
                  )}
                  <button className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors">
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  <button
                    onClick={() => handleDeleteServer(server.id)}
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}