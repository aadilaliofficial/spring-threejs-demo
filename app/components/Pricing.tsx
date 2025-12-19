"use client";

import { useState } from "react";

export default function Pricing() {
  const [length, setLength] = useState(1);
  const [diameter, setDiameter] = useState(0.5);

  const price = (length * 100 + diameter * 200).toFixed(2);

  return (
    <div style={{ margin: "2rem 0" }}>
      <h2>Spring Pricing</h2>
      <label>
        Length: <input type="number" value={length} onChange={(e) => setLength(parseFloat(e.target.value))} />
      </label>
      <label style={{ marginLeft: "1rem" }}>
        Diameter: <input type="number" value={diameter} onChange={(e) => setDiameter(parseFloat(e.target.value))} />
      </label>
      <p>Total Price: ${price}</p>
    </div>
  );
}
