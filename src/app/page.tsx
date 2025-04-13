import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { UserAvatar } from "@/components/layout";
import Link from "next/link";
import {
  Edit3,
  Sparkles,
  Brain,
  Tag,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col bg-black text-white overflow-hidden">
      {/* Header/Navigation */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-black/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center max-w-6xl">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute -inset-1 bg-white/20 rounded-full blur-sm" />
              <Edit3 className="h-6 w-6 text-white relative" />
            </div>
            <span className="font-bold text-xl tracking-tight">Notes AI</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:bg-white/5 border-white/20 text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                <UserAvatar user={user} />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:bg-white/5 text-white"
                  >
                    Sign in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    variant="default"
                    size="sm"
                    className="transition-all hover:scale-105 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] bg-white text-black"
                  >
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-24 md:py-36 overflow-hidden">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.03]"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>

        <div className="container mx-auto px-4 md:px-6 relative">
          <div className="grid gap-12 md:grid-cols-2 items-center max-w-6xl mx-auto">
            <div className="flex flex-col justify-center space-y-8 text-center md:text-left order-2 md:order-1">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-sm font-medium mb-2 mx-auto md:mx-0 backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI-Powered Note Taking</span>
                </div>
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                  Note-taking,{" "}
                  <span className="bg-gradient-to-r from-white via-white/90 to-white/70 bg-clip-text text-transparent">
                    supercharged
                  </span>
                </h1>
                <p className="text-white/70 text-lg md:text-xl leading-relaxed mt-2 max-w-[600px] mx-auto md:mx-0">
                  Elevate your note-taking experience with powerful AI features.
                  Organize, transform, and enhance your notes like never before.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-4">
                <Link href="/register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="h-12 px-8 font-medium transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] group w-full sm:w-auto bg-white text-black border-0"
                  >
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 px-8 font-medium transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] w-full sm:w-auto border-white/20 text-white hover:bg-white/5"
                  >
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-center order-1 md:order-2">
              <div className="relative aspect-square w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/10 bg-black/50 backdrop-blur-sm shadow-[0_0_25px_rgba(255,255,255,0.1)]">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                <div className="glowing-dots">
                  <span className="glowing-dot"></span>
                  <span className="glowing-dot"></span>
                  <span className="glowing-dot"></span>
                  <span className="glowing-dot"></span>
                  <span className="glowing-dot"></span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex items-center flex-col gap-3 relative">
                    <div className="rounded-full bg-white/10 p-4 relative">
                      <div className="absolute inset-0 rounded-full pulse-ring"></div>
                      <Edit3 className="h-14 w-14 text-white" />
                    </div>
                    <span className="text-xl font-medium mt-2">Notes AI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 md:py-32 relative">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.03]"></div>
        <div className="absolute top-40 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>
        <div className="container px-4 md:px-6 relative max-w-6xl mx-auto">
          <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-sm font-medium mb-2 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Feature-rich</span>
            </div>
            <div className="space-y-2 max-w-[800px]">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                Powerful AI Features
              </h2>
              <p className="text-white/70 text-lg md:text-xl leading-relaxed mx-auto max-w-[800px]">
                Transform your note-taking with our suite of AI-powered tools
                designed to save time and enhance your content.
              </p>
            </div>
          </div>

          <div className="grid gap-8 py-8 md:grid-cols-3">
            {/* Feature 1 */}
            <Card className="feature-card border border-white/10 bg-black/50 backdrop-blur-sm rounded-xl shadow-[0_0_25px_rgba(255,255,255,0.05)] overflow-hidden group h-full hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all">
              <CardHeader>
                <div className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 mx-auto glow-sm">
                  <Sparkles className="h-7 w-7 text-white" />
                </div>
                <CardTitle className="text-xl text-center text-white">
                  Smart Content Enhancement
                </CardTitle>
                <CardDescription className="text-base mt-2 text-center text-white/70">
                  Improve your writing with AI-powered grammar fixes,
                  rephrasing, and content expansion.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <div className="h-48 w-full max-w-[280px] rounded-md bg-white/5 flex items-center justify-center overflow-hidden">
                  <div className="text-sm text-white/50">
                    <svg
                      className="h-16 w-16 text-white/20"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M18.5 2h-12c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18h-12V4h12v16zM9 8h6v2H9V8zm0 3h6v2H9v-2zm0 3h6v2H9v-2z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="feature-card border border-white/10 bg-black/50 backdrop-blur-sm rounded-xl shadow-[0_0_25px_rgba(255,255,255,0.05)] overflow-hidden group h-full hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all">
              <CardHeader>
                <div className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 mx-auto glow-sm">
                  <Brain className="h-7 w-7 text-white" />
                </div>
                <CardTitle className="text-xl text-center text-white">
                  AI-Powered Analysis
                </CardTitle>
                <CardDescription className="text-base mt-2 text-center text-white/70">
                  Extract key points, summarize content, and generate titles
                  automatically.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <div className="h-48 w-full max-w-[280px] rounded-md bg-white/5 flex items-center justify-center overflow-hidden">
                  <div className="text-sm text-white/50">
                    <svg
                      className="h-16 w-16 text-white/20"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-14h2v7h-2zm0 8h2v2h-2z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="feature-card border border-white/10 bg-black/50 backdrop-blur-sm rounded-xl shadow-[0_0_25px_rgba(255,255,255,0.05)] overflow-hidden group h-full hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all">
              <CardHeader>
                <div className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 mx-auto glow-sm">
                  <Tag className="h-7 w-7 text-white" />
                </div>
                <CardTitle className="text-xl text-center text-white">
                  Efficient Organization
                </CardTitle>
                <CardDescription className="text-base mt-2 text-center text-white/70">
                  Keep your notes organized with tags, favorites, and archiving
                  features.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <div className="h-48 w-full max-w-[280px] rounded-md bg-white/5 flex items-center justify-center overflow-hidden">
                  <div className="text-sm text-white/50">
                    <svg
                      className="h-16 w-16 text-white/20"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 md:py-32 bg-white/[0.02] relative">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.02]"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-[100px]"></div>
        <div className="container px-4 md:px-6 relative max-w-6xl mx-auto">
          <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-sm font-medium mb-2 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Simple Process</span>
            </div>
            <div className="space-y-2 max-w-[800px]">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                How It Works
              </h2>
              <p className="text-white/70 text-lg md:text-xl leading-relaxed mx-auto">
                Getting started with Notes AI is simple. Create, enhance, and
                organize your notes in just a few steps.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 py-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/10 hidden md:block -z-10 transform -translate-y-1/2"></div>

            {/* Step 1 */}
            <div className="flex flex-col items-center text-center relative group">
              <div className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center mb-6 font-bold text-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] relative z-10 transition-transform group-hover:scale-110">
                1
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">
                Create a Note
              </h3>
              <p className="text-white/70 text-base leading-relaxed max-w-[300px] mx-auto">
                Start writing your thoughts, ideas, or information in our clean,
                distraction-free editor.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center relative group">
              <div className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center mb-6 font-bold text-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] relative z-10 transition-transform group-hover:scale-110">
                2
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">
                Enhance with AI
              </h3>
              <p className="text-white/70 text-base leading-relaxed max-w-[300px] mx-auto">
                Use our AI features to summarize, expand, translate, or improve
                your content with one click.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center relative group">
              <div className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center mb-6 font-bold text-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] relative z-10 transition-transform group-hover:scale-110">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">
                Organize & Find
              </h3>
              <p className="text-white/70 text-base leading-relaxed max-w-[300px] mx-auto">
                Tag, archive, or favorite your notes for easy organization and
                retrieval when needed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.03]"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>

        <div className="container px-4 md:px-6 relative">
          <div className="max-w-[800px] mx-auto bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl p-8 md:p-12 shadow-[0_0_50px_rgba(255,255,255,0.05)]">
            <div className="flex flex-col items-center justify-center space-y-6 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-sm font-medium mb-2 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Start Today</span>
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                  Ready to Transform Your Note-Taking?
                </h2>
                <p className="max-w-[600px] mx-auto text-white/70 text-lg leading-relaxed">
                  Join thousands of users who've upgraded their note-taking
                  experience with our AI-powered tools.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-6 w-full max-w-md justify-center">
                <Link href="/register" className="w-full">
                  <Button
                    size="lg"
                    className="h-12 w-full font-medium transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] group bg-white text-black border-0 glow-btn"
                  >
                    Sign Up Now
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link href="/dashboard" className="w-full">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full font-medium transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] border-white/20 text-white hover:bg-white/5"
                  >
                    Take a Tour
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10 mt-auto backdrop-blur-sm bg-black/80">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-6 md:mb-0">
              <div className="relative">
                <div className="absolute -inset-1 bg-white/20 rounded-full blur-sm" />
                <Edit3 className="h-5 w-5 text-white relative" />
              </div>
              <span className="font-semibold">Notes AI</span>
            </div>
            <div className="text-sm text-white/50">
              © {new Date().getFullYear()} Notes AI. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Add this to your global CSS or as a style component
// .bg-grid-pattern {
//   background-size: 50px 50px;
//   background-image:
//     linear-gradient(to right, rgba(0, 0, 0, 0.05) 1px, transparent 1px),
//     linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
// }
