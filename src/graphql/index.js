import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs } from './schemas/index.js';
import { resolvers } from './resolvers/index.js';
import { getGraphQLUser } from '../middlewares/auth.js';

export const createApolloServer = async () => {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    formatError: (formattedError) => ({
      message: formattedError.message,
      code: formattedError.extensions?.code,
    }),
  });

  await server.start();

  const middleware = expressMiddleware(server, {
    context: async ({ req }) => {
      const user = await getGraphQLUser(req);
      return { user };
    },
  });

  return middleware;
};
