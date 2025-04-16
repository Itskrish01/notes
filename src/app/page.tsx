import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { UserAvatar } from "@/components/layout";
import Link from "next/link";
import Image from "next/image";
import {
  Edit3,
  Sparkles,
  Brain,
  Tag,
  LayoutDashboard,
  ArrowRight,
  ChevronRight,
  Share2,
  CreditCard,
  MessageSquare,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ReactNode } from "react";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

type Feature = {
  title: string;
  description: string;
  icon: ReactNode;
  svgPath: string;
};

type Step = {
  number: number;
  title: string;
  description: string;
};

type BentoFeature = {
  Icon: any;
  name: string;
  description: string;
  href: string;
  cta: string;
  background: ReactNode;
  className: string;
};

export default async function LandingPage() {
  const user = await getCurrentUser();

  // Features data
  const features: Feature[] = [
    {
      title: "Smart Content Enhancement",
      description:
        "Improve your writing with AI-powered grammar fixes, rephrasing, and content expansion.",
      icon: <Sparkles className="h-8 w-8 text-white" />,
      svgPath:
        "M18.5 2h-12c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18h-12V4h12v16zM9 8h6v2H9V8zm0 3h6v2H9v-2zm0 3h6v2H9v-2z",
    },
    {
      title: "AI-Powered Analysis",
      description:
        "Extract key points, summarize content, and generate titles automatically.",
      icon: <Brain className="h-8 w-8 text-white" />,
      svgPath:
        "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-14h2v7h-2zm0 8h2v2h-2z",
    },
    {
      title: "Efficient Organization",
      description:
        "Keep your notes organized with tags, favorites, and archiving features.",
      icon: <Tag className="h-8 w-8 text-white" />,
      svgPath: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
    },
  ];

  // Steps data
  const steps: Step[] = [
    {
      number: 1,
      title: "Create a Note",
      description:
        "Start writing your thoughts, ideas, or information in our clean, distraction-free editor.",
    },
    {
      number: 2,
      title: "Enhance with AI",
      description:
        "Use our AI features to summarize, expand, translate, or improve your content with one click.",
    },
    {
      number: 3,
      title: "Organize & Find",
      description:
        "Tag, archive, or favorite your notes for easy organization and retrieval when needed.",
    },
  ];

  // Bento features
  const bentoFeatures: BentoFeature[] = [
    {
      Icon: MessageSquare,
      name: "Custom AI Prompts",
      description:
        "Create and save your own AI prompts to quickly generate content tailored to your specific needs.",
      href: "/",
      cta: "Learn more",
      background: (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute -right-5 -bottom-5 w-[120%] h-[120%] rotate-12 transform-gpu opacity-30">
            <Image
              src="/images/ai-prompt.jpg"
              alt="AI Prompts"
              fill
              className="object-cover scale-125 grayscale"
              style={{ objectPosition: "20% 80%" }}
            />
          </div>
        </div>
      ),
      className: "lg:row-start-1 lg:row-end-4 lg:col-start-2 lg:col-end-3",
    },
    {
      Icon: Brain,
      name: "Full text search",
      description:
        "Search through all your notes in one place with powerful filtering options.",
      href: "/",
      cta: "Learn more",
      background: (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute -left-10 -top-5 w-[130%] h-[130%] -rotate-6 transform-gpu opacity-30">
            <Image
              src="/images/search.jpg"
              alt="Search functionality"
              fill
              className="object-cover scale-110 grayscale"
              style={{ objectPosition: "30% 40%" }}
            />
          </div>
        </div>
      ),
      className: "lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-3",
    },
    {
      Icon: Edit3,
      name: "Multilingual",
      description:
        "Supports 100+ languages and can translate your notes with one click.",
      href: "/",
      cta: "Learn more",
      background: (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute -right-20 -bottom-10 w-[140%] h-[140%] rotate-[-8deg] transform-gpu opacity-30">
            <Image
              src="/images/languages.jpg"
              alt="Multiple languages"
              fill
              className="object-cover scale-130 grayscale"
              style={{ objectPosition: "60% 70%" }}
            />
          </div>
        </div>
      ),
      className: "lg:col-start-1 lg:col-end-2 lg:row-start-3 lg:row-end-4",
    },
    {
      Icon: Share2,
      name: "Share Your Notes",
      description:
        "Collaborate with others by sharing your notes with specific people or making them public.",
      href: "/",
      cta: "Learn more",
      background: (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute -left-5 -top-5 w-[125%] h-[125%] rotate-[10deg] transform-gpu opacity-30">
            <Image
              src="/images/sharing.jpg"
              alt="Sharing content"
              fill
              className="object-cover scale-115 grayscale"
              style={{ objectPosition: "35% 25%" }}
            />
          </div>
        </div>
      ),
      className: "lg:col-start-3 lg:col-end-3 lg:row-start-1 lg:row-end-2",
    },
    {
      Icon: CreditCard,
      name: "AI Credits",
      description:
        "Purchase credits to unlock even more AI features and enhance your note-taking experience.",
      href: "/",
      cta: "Learn more",
      background: (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute -right-10 -top-15 w-[135%] h-[135%] -rotate-[5deg] transform-gpu opacity-30">
            <Image
              src="/images/credits.jpg"
              alt="AI Credits"
              fill
              className="object-cover scale-120 grayscale"
              style={{ objectPosition: "70% 30%" }}
            />
          </div>
        </div>
      ),
      className: "lg:col-start-3 lg:col-end-3 lg:row-start-2 lg:row-end-4",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-black text-white overflow-hidden">
      {/* Header/Navigation */}
      <header className="border-b border-white/10 backdrop-blur-md bg-black/90 sticky top-0 z-50">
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
                    className="gap-2 transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.25)] hover:bg-white/5 border-white/20 text-white rounded-full px-5"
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
                    className="transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.25)] hover:bg-white/5 text-white rounded-full px-5"
                  >
                    Sign in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    variant="default"
                    size="sm"
                    className="transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] bg-white text-black rounded-full font-medium px-5"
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
      <section className="relative py-32 md:py-48 overflow-hidden flex items-center">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.03] z-0"></div>
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-[150px] z-0"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-[150px] z-0"></div>
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] bg-white/3 rounded-full blur-[120px] z-0 opacity-30"></div>
        <div className="absolute -bottom-40 right-0 w-[500px] h-[500px] bg-white/3 rounded-full blur-[130px] z-0 opacity-30"></div>
        <div className="absolute top-1/3 right-1/3 w-[300px] h-[300px] bg-white/2 rounded-full blur-[80px] z-0 opacity-20"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center backdrop-blur-[2px]">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-medium mb-3 backdrop-blur-sm border border-white/10 shadow-[0_0_10px_rgba(255,255,255,0.1)]">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span>AI-Powered Note Taking</span>
              </div>
              <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
                Note-taking,{" "}
                <span className="bg-gradient-to-r from-white via-white/90 to-white/70 bg-clip-text text-transparent">
                  supercharged
                </span>
              </h1>
              <p className="text-white/80 text-lg md:text-xl leading-relaxed max-w-[700px] mx-auto">
                Elevate your note-taking experience with powerful AI features.
                Organize, transform, and enhance your notes like never before.
              </p>

              <div className="flex justify-center pt-10">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="h-16 px-14 font-medium text-base rounded-full transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.5)] bg-white text-black border-0 group relative overflow-hidden"
                  >
                    <span className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-40 blur-xl transition-opacity"></span>
                    <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-10 bg-black transition-opacity"></span>
                    <span className="relative flex items-center gap-2 text-lg font-semibold">
                      Get Started
                      <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Button>
                </Link>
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
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-medium mb-3 backdrop-blur-sm border border-white/10">
              <Sparkles className="h-3.5 w-3.5 text-white" />
              <span>Feature-rich</span>
            </div>
            <div className="space-y-3 max-w-[800px]">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                Powerful AI Features
              </h2>
              <p className="text-white/80 text-lg md:text-xl leading-relaxed mx-auto max-w-[800px]">
                Transform your note-taking with our suite of AI-powered tools
                designed to save time and enhance your content.
              </p>
            </div>
          </div>

          <BentoGrid className="lg:grid-rows-3">
            {bentoFeatures.map((feature) => (
              <BentoCard key={feature.name} {...feature} />
            ))}
          </BentoGrid>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 md:py-32 bg-white/[0.02] relative">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.02]"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-[100px]"></div>
        <div className="container px-4 md:px-6 relative max-w-6xl mx-auto">
          <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-medium mb-3 backdrop-blur-sm border border-white/10">
              <Sparkles className="h-3.5 w-3.5 text-white" />
              <span>Simple Process</span>
            </div>
            <div className="space-y-3 max-w-[800px]">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                How It Works
              </h2>
              <p className="text-white/80 text-lg md:text-xl leading-relaxed mx-auto">
                Getting started with Notes AI is simple. Create, enhance, and
                organize your notes in just a few steps.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 py-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10 hidden md:block -z-10 transform -translate-y-1/2"></div>

            {steps.map((step, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center relative group"
              >
                <div className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center mb-6 font-bold text-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] relative z-10 transition-transform group-hover:scale-110">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">
                  {step.title}
                </h3>
                <p className="text-white/80 text-base leading-relaxed max-w-[300px] mx-auto">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-grid-white-pattern opacity-[0.03]"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>

        <div className="container px-4 md:px-6 relative">
          <div className="max-w-[800px] mx-auto bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl p-10 md:p-14 shadow-[0_0_50px_rgba(255,255,255,0.08)]">
            <div className="flex flex-col items-center justify-center space-y-6 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-medium mb-3 backdrop-blur-sm border border-white/10">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span>Start Today</span>
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                  Ready to Transform Your Note-Taking?
                </h2>
                <p className="max-w-[600px] mx-auto text-white/80 text-lg leading-relaxed">
                  Join thousands of users who've upgraded their note-taking
                  experience with our AI-powered tools.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-6 w-full max-w-md justify-center">
                <Link href="/register" className="w-full">
                  <Button
                    size="lg"
                    className="h-14 w-full text-base font-medium transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.45)] group bg-white text-black border-0 rounded-full relative"
                  >
                    <span className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-25 blur-lg transition-opacity"></span>
                    <span className="relative flex items-center gap-2">
                      Sign Up Now
                      <ArrowRight className="ml-1 h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Button>
                </Link>
                <Link href="/dashboard" className="w-full">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-14 w-full text-base font-medium transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:bg-white/5 border-white/20 text-white rounded-full"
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
