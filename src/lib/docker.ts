import Docker from "dockerode";

const docker = new Docker();

export interface MinecraftServerConfig {
  name: string;
  memory: number; // in MB
  port: number;
  version: string;
  maxPlayers: number;
}

export class MinecraftServerManager {
  private getContainerName(serverId: string): string {
    return `mc-server-${serverId}`;
  }

  async createServer(serverId: string, config: MinecraftServerConfig): Promise<string> {
    try {
      const container = await docker.createContainer({
        Image: "itzg/minecraft-server:latest",
        name: this.getContainerName(serverId),
        Env: [
          "EULA=TRUE",
          `VERSION=${config.version}`,
          `MAX_PLAYERS=${config.maxPlayers}`,
          "DIFFICULTY=easy",
          "MODE=survival",
          "ENABLE_WHITELIST=true",
        ],
        HostConfig: {
          Memory: config.memory * 1024 * 1024, // Convert MB to bytes
          PortBindings: {
            "25565/tcp": [{ HostPort: config.port.toString() }],
          },
          RestartPolicy: {
            Name: "unless-stopped",
          },
        },
        ExposedPorts: {
          "25565/tcp": {},
        },
      });

      return container.id;
    } catch (error) {
      console.error("Failed to create Minecraft server:", error);
      throw new Error("Failed to create server");
    }
  }

  async startServer(serverId: string): Promise<void> {
    try {
      const container = docker.getContainer(this.getContainerName(serverId));
      await container.start();
    } catch (error) {
      console.error("Failed to start server:", error);
      throw new Error("Failed to start server");
    }
  }

  async stopServer(serverId: string): Promise<void> {
    try {
      const container = docker.getContainer(this.getContainerName(serverId));
      await container.stop();
    } catch (error) {
      console.error("Failed to stop server:", error);
      throw new Error("Failed to stop server");
    }
  }

  async deleteServer(serverId: string): Promise<void> {
    try {
      const container = docker.getContainer(this.getContainerName(serverId));
      await container.stop();
      await container.remove();
    } catch (error) {
      console.error("Failed to delete server:", error);
      throw new Error("Failed to delete server");
    }
  }

  async getServerStatus(serverId: string): Promise<string> {
    try {
      const container = docker.getContainer(this.getContainerName(serverId));
      const info = await container.inspect();
      return info.State.Status;
    } catch (error) {
      return "not-found";
    }
  }

  async getServerLogs(serverId: string, lines: number = 100): Promise<string> {
    try {
      const container = docker.getContainer(this.getContainerName(serverId));
      const logs = await container.logs({
        stdout: true,
        stderr: true,
        tail: lines,
      });
      return logs.toString();
    } catch (error) {
      console.error("Failed to get server logs:", error);
      return "Failed to retrieve logs";
    }
  }
}

export const mcServerManager = new MinecraftServerManager();