# MCHostPro - Minecraft Server Hosting Platform

A modern, full-stack Minecraft server hosting platform built with Next.js, TypeScript, and Docker. Allows users to subscribe to hosting plans and manage their Minecraft servers through a web interface.

## Features

- **User Authentication** - Google OAuth integration with NextAuth.js
- **Subscription Management** - Stripe integration for monthly/yearly billing
- **Server Management** - Docker-based Minecraft server deployment
- **Real-time Dashboard** - Monitor server status and control servers
- **Multiple Plans** - Starter, Professional, and Enterprise tiers
- **Responsive Design** - Modern UI with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, tRPC
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with Google OAuth
- **Payments**: Stripe for subscriptions
- **Server Management**: Docker with itzg/minecraft-server
- **UI Components**: Lucide React icons

## Setup Instructions

### 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/mcserver"

# NextAuth.js
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

### 2. Database Setup

1. Install PostgreSQL locally or use a cloud provider
2. Create a database named `mcserver`
3. Run Prisma migrations:

```bash
npm run db:migrate
npm run db:push
```

### 3. Stripe Setup

1. Create a Stripe account
2. Get your API keys from the Stripe dashboard
3. Create products and prices in Stripe for your hosting plans
4. Update the `stripePriceId` in your database for each plan
5. Set up webhooks endpoint: `https://yourapp.com/api/webhooks/stripe`

### 4. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`

### 5. Docker Setup

Make sure Docker is installed and running on your server:

```bash
# Install Docker (Ubuntu)
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER
```

### 6. Install Dependencies & Run

```bash
npm install
npm run dev
```

## Database Schema

The application uses these main models:

- **User** - User accounts with authentication
- **Subscription** - Stripe subscription management
- **Plan** - Hosting plans (Starter, Professional, Enterprise)
- **MinecraftServer** - Individual server instances

## API Endpoints

- `GET/POST /api/servers` - List/create servers
- `GET/PATCH/DELETE /api/servers/[id]` - Server management
- `POST /api/checkout` - Create Stripe checkout session
- `POST /api/webhooks/stripe` - Handle Stripe webhooks

## Deployment

### Production Server Requirements

- Ubuntu 20.04+ or similar Linux distribution
- Docker and Docker Compose
- PostgreSQL database
- Reverse proxy (nginx) with SSL
- Minimum 4GB RAM, 50GB storage

### Docker Container Management

The application uses Docker containers to isolate Minecraft servers:

- Each server gets its own container
- Resource limits based on subscription plan
- Automatic port allocation
- Data persistence through volumes

### Scaling Considerations

- Use load balancer for multiple web instances
- Separate database server for better performance
- Consider Docker Swarm or Kubernetes for container orchestration
- Monitor resource usage and implement auto-scaling

## Security Features

- DDoS protection through reverse proxy
- Isolated server containers
- Secure payment processing with Stripe
- Environment variable protection
- User authentication and authorization

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Support

For issues and feature requests, please create an issue in the repository.

## License

MIT License - see LICENSE file for details.
