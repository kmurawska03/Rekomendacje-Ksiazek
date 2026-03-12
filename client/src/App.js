import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_KSIAZKI, GET_POLECANE_AUTOR, GET_POLECANE_CZYTELNICY, GET_POLECANE_GATUNEK  } from "./graphql/queries";

import BookTable from "./elements/BookTable.js"
import RecommendedTable from "./elements/RecommendedTable.js"

import "./App.css";


function App() {
  const { data, loading, error } = useQuery(GET_KSIAZKI);
  const [checkedBooks, setCheckedBooks] = useState([]);

  if (loading) return <p>Ładowanie...</p>;
  if (error) return <p>Error: {error.message}</p>;
  
  return (
    <div className="tables-container">
      <BookTable 
        data={data} 
        checkedBooks={checkedBooks}
        setCheckedBooks={setCheckedBooks}
      />
      <div>
        <RecommendedTable readBooks={checkedBooks} query={GET_POLECANE_CZYTELNICY } title={"Inni przeczytali również:"} />
        <RecommendedTable readBooks={checkedBooks} query={GET_POLECANE_AUTOR } title={"Inne od tych autorów:"} />
        <RecommendedTable readBooks={checkedBooks} query={GET_POLECANE_GATUNEK } title={"Inne z twojego ulubionego gatunku:"} />
      </div>
    </div>
  );
}

export default App;
