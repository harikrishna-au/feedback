import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const adminUsername = process.env.ADMIN_USERNAME;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminUsername || !adminPassword) {
          console.error('Admin credentials not configured in environment variables');
          return null;
        }

        // Check username
        if (credentials.username !== adminUsername) {
          return null;
        }

        // Check password - support both plain text (for development) and hashed passwords
        let isValidPassword = false;
        
        if (adminPassword.startsWith('$2')) {
          // Hashed password
          isValidPassword = await bcrypt.compare(credentials.password, adminPassword);
        } else {
          // Plain text password (development only)
          isValidPassword = credentials.password === adminPassword;
        }

        if (!isValidPassword) {
          return null;
        }

        return {
          id: '1',
          name: 'Admin',
          email: 'admin@localhost',
        };
      }
    })
  ],
  pages: {
    signIn: '/admin/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };