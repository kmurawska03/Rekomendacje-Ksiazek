import { ApolloServer } from "@apollo/server";
import express from "express";
import { expressMiddleware } from "@apollo/server/express4";
import path from "path";
import { fileURLToPath } from "url";
import neo4j from "neo4j-driver";
import { Neo4jGraphQL } from "@neo4j/graphql";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const typeDefs = `
type Ksiazka @node {
  id: ID! @id
  tytul: String!
  opis: String
  autorzy: [Autor!]! @relationship(type: "NAPISAL", direction: IN)
  gatunki: [Gatunek!]! @relationship(type: "NALEZY_DO", direction: OUT)
  czytelnicy: [Czytelnik!]! @relationship(type: "PRZECZYTAL", direction: IN)
}

type Autor @node {
  id: ID! @id
  imie: String!
  nazwisko: String!
  ksiazki: [Ksiazka!]! @relationship(type: "NAPISAL", direction: OUT)
}

type Gatunek @node {
  id: ID! @id
  nazwa: String!
  ksiazki: [Ksiazka!]! @relationship(type: "NALEZY_DO", direction: IN)
}

type Czytelnik @node {
  id: ID! @id
  nazwa: String!
  przeczytane: [Ksiazka!]! @relationship(type: "PRZECZYTAL", direction: OUT)
}

type Query {
  recommendByRead(readBooks: [ID!]!): [Ksiazka!]!
  recommendByAutor(readBooks: [ID!]!): [Ksiazka!]!
  recommendByGatunek(readBooks: [ID!]!): [Ksiazka!]!
}
`;

const driver = neo4j.driver(
  process.env.NEO4J_URI,  
  neo4j.auth.basic(
    process.env.NEO4J_USERNAME, 
    process.env.NEO4J_PASSWORD
))

const resolvers = {
  Query: {
    recommendByRead: async (parent, { readBooks }, context) => {
      const session = driver.session();

       try {
        const result = await session.run(
          `MATCH (u:Czytelnik)-[:PRZECZYTAL]->(k:Ksiazka)
           WHERE k.id IN $readBooks
           WITH u
           MATCH (u)-[:PRZECZYTAL]->(rec:Ksiazka)
           WHERE NOT rec.id IN $readBooks
           RETURN DISTINCT rec
           ORDER BY rec.tytul
           LIMIT 20`,
          { readBooks }
        );
        
        const recommendations = result.records.map(record => {
          const rec = record.get('rec');
          return rec.properties;
        });
        
        return recommendations;

      } finally {
        await session.close();
      }
    },

    recommendByAutor: async (parent, { readBooks }, context) => {
      const session = driver.session();
      
      try {
        const result = await session.run(
          `MATCH (k:Ksiazka)<-[:NAPISAL]-(a:Autor)
           WHERE k.id IN $readBooks
           WITH COLLECT(DISTINCT a) as autorzy
           UNWIND autorzy as autor
           MATCH (autor)-[:NAPISAL]->(rec:Ksiazka)
           WHERE NOT rec.id IN $readBooks
           RETURN DISTINCT rec
           ORDER BY rec.tytul
           LIMIT 20`,
          { readBooks }
        );
        
        return result.records.map(record => record.get('rec').properties);
        
      } finally {
        await session.close();
      }
    },
    
    recommendByGatunek: async (parent, { readBooks }, context) => {
      const session = driver.session();
      
      try {
        const result = await session.run(
          `MATCH (k:Ksiazka)-[:NALEZY_DO]->(g:Gatunek)
           WHERE k.id IN $readBooks
           WITH g, COUNT(k) as liczba
           ORDER BY liczba DESC
           LIMIT 1
           MATCH (g)<-[:NALEZY_DO]-(rec:Ksiazka)
           WHERE NOT rec.id IN $readBooks
           RETURN DISTINCT rec
           ORDER BY rec.tytul
           LIMIT 20`,
          { readBooks }
        );
        
        return result.records.map(record => record.get('rec').properties);
        
      } finally {
        await session.close();
      }
    }

  }
};

const neoSchema = new Neo4jGraphQL({
  typeDefs,
  driver,
  resolvers
});

async function start() {
  try {
    const schema = await neoSchema.getSchema();

    const server = new ApolloServer({
      schema
    });
    await server.start();

    app.use(express.json());
    app.use("/graphql", expressMiddleware(server));

    app.use(express.static(path.join(__dirname, "client/build")));

    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "client/build", "index.html"));
    });

    app.listen(PORT, () => {
      console.log(`Serwer działa na porcie ${PORT}`);
    });
  } catch (err) {
    console.error("Error");
    console.error(err);
  }
}

start();
