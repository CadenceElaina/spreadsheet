import React from "react";
import { useState, useRef, useEffect } from "react";
const ClickCounter = () => {
  const clickCounterRef = useRef(null);
  const [tracking, setTracking] = "Start tracking";
  const [inside, setInside] = useState(0);
  const [outside, setOutside] = useState(0);

  useEffect(() => {
    if (tracking === "Stop tracking") return;
    const handleClickedOutside = (e) => {
        if()
      document.addEventListener("mousedown", handleClickedOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickedOutside);
      };
    };
  }, [clickCounterRef]);

  return (
    <div style={{ width: "200px", height: "200px", border: "2px solid black" }}>
      <h2>{tracking}</h2>
      <button onClick={() => setTracking("Stop tracking")}></button>
      {inside && <div>{inside}</div>}
      {outside && <div>{outside}</div>}
    </div>
  );
};

export default ClickCounter;
