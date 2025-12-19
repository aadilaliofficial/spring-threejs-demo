"use client";
import { useState } from "react";

export default function ForceTester({ k, onChange }: any) {
  const [d, setD] = useState(0);

  return (
    <>
      <input
        type="range"
        min={0}
        max={20}
        value={d}
        onChange={(e) => {
          setD(+e.target.value);
          onChange(+e.target.value);
        }}
      />
      <p>Force: {(k * d).toFixed(2)} N</p>
    </>
  );
}
