import { useEffect } from "react";
import { useLazyQuery } from "@apollo/client/react";

function RecommendedTable({ readBooks, query, title }) {
  const [getRecommended, { data, loading, error }] = useLazyQuery(query);

  useEffect(() => {
    //if (readBooks.length > 0) {
      getRecommended({ variables: { readBooks } });
    //}
  }, [readBooks, getRecommended]);

  if (loading) return <p>Ładowanie...</p>;
  if (error) return <p>Error: {error.message}</p>;
  if (!data || !data.polecane) return null;

  return (
    <div className="container">
      <h2>{title}</h2>

      <table className="table2 table">
        <thead>
          <tr>
            <th>Tytuł</th>
            <th>Opis</th>
          </tr>
        </thead>
        <tbody>
            {data.polecane.map((k) => (
                <tr key={k.id}>
                    <td>{k.tytul}</td>
                    <td>{k.opis || "-"}</td>
                </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecommendedTable;
