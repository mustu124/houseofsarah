// From the brand's size chart (measurements in inches).
const ROWS = [
  ["XXS", 13.5, 30, 24, 34],
  ["XS", 14, 32, 26, 36],
  ["S", 14.5, 34, 28, 38],
  ["M", 15, 36, 30, 40],
  ["L", 15.5, 38, 32, 42],
  ["XL", 16, 40, 34, 44],
  ["XXL", 16.5, 42, 36, 46],
  ["3XL", 17, 46, 38, 48],
  ["4XL", 17.5, 48, 40, 50],
];

export default function SizeChart() {
  return (
    <div className="table-wrap">
      <table className="size-table">
        <caption className="hint" style={{ captionSide: "bottom", textAlign: "left" }}>
          All measurements in inches.
        </caption>
        <thead>
          <tr>
            <th scope="col">Size</th>
            <th scope="col">Shoulder</th>
            <th scope="col">Chest</th>
            <th scope="col">Waist</th>
            <th scope="col">Hips</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([s, ...v]) => (
            <tr key={s}>
              <td>{s}</td>
              {v.map((n, i) => (
                <td key={i}>{n}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function HowToMeasure() {
  return (
    <ul>
      <li>
        <strong>Shoulder:</strong> measure from one end of the shoulder to the other.
      </li>
      <li>
        <strong>Chest:</strong> measure over the fullest part of your bust while wearing a bra that fits.
      </li>
      <li>
        <strong>Waist:</strong> measure across your waist from one end to the other.
      </li>
      <li>
        <strong>Hip:</strong> measure around the fullest part of your lower hip.
      </li>
    </ul>
  );
}
