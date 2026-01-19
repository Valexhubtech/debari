import { ApolloServer } from '@apollo/server';
import { startServerAndCreateNextHandler } from '@as-integrations/next';
import { typeDefs } from '@/lib/graphql/schema';
import { resolvers } from '@/lib/graphql/resolvers';
import { initDatabase } from '@/lib/database';

// Initialize database on server start
initDatabase();

const server = new ApolloServer({
  typeDefs,
  resolvers,
  // Enable GraphQL Playground in development
  introspection: process.env.NODE_ENV !== 'production',
});

const handler = startServerAndCreateNextHandler<Request>(server, {
  context: async (req, res) => ({
    req,
    res,
  }),
});

export { handler as GET, handler as POST };