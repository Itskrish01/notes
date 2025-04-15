import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email,
          },
        });

        if (!user) {
          return null;
        }

        // Handle users who registered through OAuth providers (they won't have a password)
        if (!user.password) {
          return null;
        }

        const isPasswordValid = await compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      // Check if token has expired
      if (
        token.exp &&
        typeof token.exp === "number" &&
        Date.now() > token.exp * 1000
      ) {
        // Token has expired
        return { expires: "" } as any;
      }

      if (session.user && token) {
        // Check if the user still exists in the database
        const userExists = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { id: true },
        });

        // If user doesn't exist anymore, return empty session
        if (!userExists) {
          return { expires: "" } as any;
        }

        session.user.id = token.id as string;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // Set token expiration (e.g., 7 days from now)
        token.exp = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;
      }
      return token;
    },
  },
  events: {
    async createUser({ user }) {
      // Create initial credits for users created through OAuth
      if (user.id) {
        const existingCredits = await prisma.credits.findUnique({
          where: { userId: user.id },
        });

        // Only create credits if the user doesn't already have them
        if (!existingCredits) {
          await prisma.credits.create({
            data: {
              userId: user.id,
              amount: 50, // Default 50 credits
            },
          });
        }
      }
    },
  },
};
