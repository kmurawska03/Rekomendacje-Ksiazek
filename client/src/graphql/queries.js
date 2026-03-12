import { gql } from "@apollo/client";

export const GET_KSIAZKI = gql`
  query {
    ksiazkas {
      id
      tytul
      opis
      autorzy {
        imie
        nazwisko
      }
      gatunki {
        nazwa
      }
    }
  }
`;

export const GET_POLECANE_CZYTELNICY = gql`
  query recommended($readBooks: [ID!]!) {
    polecane: recommendByRead(readBooks: $readBooks) {
      id
      tytul
      opis
    }
  }
`;

export const GET_POLECANE_AUTOR = gql`
  query recommended($readBooks: [ID!]!) {
    polecane: recommendByAutor(readBooks: $readBooks) {
      id
      tytul
      opis
    }
  }
`;

export const GET_POLECANE_GATUNEK = gql`
  query recommended($readBooks: [ID!]!) {
    polecane: recommendByGatunek(readBooks: $readBooks) {
      id
      tytul
      opis
    }
  }
`;
