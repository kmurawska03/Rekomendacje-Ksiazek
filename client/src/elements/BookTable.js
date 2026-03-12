import { useState } from "react"

function BookTable({ data, checkedBooks, setCheckedBooks }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

const sortedData = [...data.ksiazkas];
if (sortConfig.key) {
  sortedData.sort((a, b) => {
    let valA = a[sortConfig.key];
    let valB = b[sortConfig.key];

    if (sortConfig.key === "autorzy") {
      valA = a.autorzy[0]?.nazwisko.toLowerCase() || "";
      valB = b.autorzy[0]?.nazwisko.toLowerCase() || "";
    }

    if (sortConfig.key === "gatunki") {
      valA = a.gatunki[0]?.nazwa.toLowerCase() || "";
      valB = b.gatunki[0]?.nazwa.toLowerCase() || "";
    }

    if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
    if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });
}

const handleSort = (key) => {
  let direction = "asc";
  if (sortConfig.key === key && sortConfig.direction === "asc") {
    direction = "desc";
  }
  setSortConfig({ key, direction });
};

  const handleCheck = (id) => {
    if (checkedBooks.includes(id)) {
      setCheckedBooks(checkedBooks.filter((x) => x !== id));
    } else {
      setCheckedBooks([...checkedBooks, id]);
    }
  };

  return (
    <div className="container">
      <h1>Lista książek</h1>

      <table className="table_sort table">
        <thead>
          <tr>

            <th onClick={() => handleSort('tytul')}>
              Tytuł
              {sortConfig.key === 'tytul' && (
                <span className="sort-arrow">
                  {sortConfig.direction === 'asc' ? '↓' : '↑'}
                </span>
              )}
            </th>

            <th onClick={() => handleSort('autorzy')}>
              Autorzy
              {sortConfig.key === 'autorzy' && (
                <span className="sort-arrow">
                  {sortConfig.direction === 'asc' ? '↓' : '↑'}
                </span>
              )}
            </th>

            <th onClick={() => handleSort('gatunki')}>
              Gatunki
              {sortConfig.key === 'gatunki' && (
                <span className="sort-arrow">
                  {sortConfig.direction === 'asc' ? '↓' : '↑'}
                </span>
              )}
            </th>

            <th onClick={() => handleSort('opis')}>
              Opis
              {sortConfig.key === 'opis' && (
                <span className="sort-arrow">
                  {sortConfig.direction === 'asc' ? '↓' : '↑'}
                </span>
              )}
            </th>

            <th className="last_col">Przeczytane</th>
          </tr>
        </thead>
        <tbody>
          {sortedData.map((k) => (
            <tr key={k.id}>
              <td>{k.tytul}</td>
              <td>{k.autorzy.map((a) => `${a.imie} ${a.nazwisko}`).join(", ")}</td>
              <td>{k.gatunki.map((g) => g.nazwa).join(", ")}</td>
              <td>{k.opis || "-"}</td>
              <td className="last_col">
                <label className="custom-checkbox">
                  <input
                    type="checkbox"
                    checked={checkedBooks.includes(k.id)}
                    onChange={() => handleCheck(k.id)}
                  />
                  <span></span>
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default BookTable;
