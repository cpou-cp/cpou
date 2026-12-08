import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authenticateUser } from './application/accounts';
import { users } from './adapters/users';

export const { handlers, auth, signOut } = NextAuth({
  pages: { signIn: '/sign-in' },
  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60 },
  providers: [Credentials({
    credentials: {
      username: { label: 'Username', type: 'text' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      const user = await authenticateUser(users, credentials?.username, credentials?.password);
      return user ? { id: user.id, name: user.username } : null;
    },
  })],
});
