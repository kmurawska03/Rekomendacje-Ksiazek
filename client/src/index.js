import ReactDOM from "react-dom/client";
import { ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";

import App from "./App";

const client = new ApolloClient({
  link: new HttpLink({ uri: "https://ksiazki-rekomendacje.onrender.com/graphql/"}),
  cache: new InMemoryCache()
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ApolloProvider client={client}>
    <App/>
  </ApolloProvider>
);

