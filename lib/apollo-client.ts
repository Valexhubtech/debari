import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { localResolvers } from './graphql/local-resolvers';

// HTTP link for server operations (sync)
const httpLink = createHttpLink({
  uri: '/api/graphql',
});

// Error link to handle offline scenarios
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (networkError) {
    console.log(`Network error: ${networkError}`);
    // Could implement fallback to local resolvers here
  }

  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path }) => {
      console.log(`GraphQL error: Message: ${message}, Location: ${locations}, Path: ${path}`);
    });
  }
});

// Context link to add headers
const contextLink = setContext((_, { headers }) => {
  return {
    headers: {
      ...headers,
    }
  };
});

export const apolloClient = new ApolloClient({
  link: from([
    errorLink,
    contextLink,
    httpLink
  ]),
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          appointments: {
            merge(existing = [], incoming) {
              return incoming;
            }
          },
          clients: {
            merge(existing = [], incoming) {
              return incoming;
            }
          },
          staff: {
            merge(existing = [], incoming) {
              return incoming;
            }
          },
          services: {
            merge(existing = [], incoming) {
              return incoming;
            }
          }
        }
      },
      Appointment: {
        fields: {
          appointmentDate: {
            read(value) {
              return value ? new Date(value) : null;
            }
          },
          endDateTime: {
            read(value) {
              return value ? new Date(value) : null;
            }
          },
          createdAt: {
            read(value) {
              return value ? new Date(value) : null;
            }
          },
          updatedAt: {
            read(value) {
              return value ? new Date(value) : null;
            }
          }
        }
      }
    }
  }),
  resolvers: localResolvers,
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all'
    },
    query: {
      errorPolicy: 'all'
    },
    mutate: {
      errorPolicy: 'all'
    }
  }
});