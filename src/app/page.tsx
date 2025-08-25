import Link from "next/link";
import { ArrowRight, Server, Shield, Zap, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-emerald-400">MCHostPro</div>
          <div className="space-x-6">
            <Link href="/pricing" className="hover:text-emerald-400 transition-colors">
              Pricing
            </Link>
            <Link href="/auth/signin" className="bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-lg transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-20">
        <div className="text-center mb-20">
          <h1 className="text-6xl font-bold mb-6">
            Premium Minecraft
            <span className="text-emerald-400"> Hosting</span>
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Deploy your Minecraft server in seconds. High-performance hosting with instant setup, DDoS protection, and 24/7 support.
          </p>
          <div className="flex gap-4 justify-center">
            <Link 
              href="/pricing"
              className="bg-emerald-500 hover:bg-emerald-600 px-8 py-4 rounded-lg font-semibold text-lg flex items-center gap-2 transition-colors"
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              href="#features"
              className="border-2 border-slate-600 hover:border-emerald-400 px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>

        <div id="features" className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          <div className="bg-slate-800 p-6 rounded-xl">
            <Server className="w-12 h-12 text-emerald-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Instant Deploy</h3>
            <p className="text-slate-300">Get your server online in under 60 seconds with automated setup.</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl">
            <Shield className="w-12 h-12 text-emerald-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">DDoS Protection</h3>
            <p className="text-slate-300">Enterprise-grade protection keeps your server online 24/7.</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl">
            <Zap className="w-12 h-12 text-emerald-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">High Performance</h3>
            <p className="text-slate-300">Premium hardware ensures smooth gameplay with no lag.</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl">
            <Users className="w-12 h-12 text-emerald-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">24/7 Support</h3>
            <p className="text-slate-300">Our experts are here to help whenever you need assistance.</p>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-4xl font-bold mb-8">Trusted by thousands of players</h2>
          <div className="flex justify-center items-center space-x-12 opacity-60">
            <div className="text-2xl font-bold">10,000+</div>
            <div className="text-2xl font-bold">Servers</div>
            <div className="text-2xl font-bold">99.9%</div>
            <div className="text-2xl font-bold">Uptime</div>
          </div>
        </div>
      </main>
    </div>
  );
}
