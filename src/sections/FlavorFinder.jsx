import { useState } from "react";
import { flavorlists } from "../constants";
import { selectFlavor } from "../utils/selectFlavor";

// Ordered preferences based on the existing notes and bestFor descriptions.
// The first entry is the featured pick when several cans fit.
const tastes = {
  Classic: ["Original"],
  Citrus: ["Zero Ultra", "Original", "Pipeline Punch", "Ultra Paradise"],
  Tropical: ["Mango Loco", "Pipeline Punch"],
  Fresh: ["Ultra Paradise", "Zero Ultra"],
};

function Choices({ label, options, current, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="flex gap-1.5">
        {options.map(option => (
          <label key={option}>
            <input className="sr-only" type="radio" name={label} value={option}
              checked={current === option} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function FlavorFinder() {
  const [sugar, setSugar] = useState("Any");
  const [taste, setTaste] = useState("Classic");
  const [preview, setPreview] = useState(null);
  const eligible = flavorlists.filter(f => sugar === "Any" || f.notes.includes(sugar));
  const exact = tastes[taste].filter(name => eligible.some(f => f.name === name));
  // Keep the sugar constraint even when the requested taste isn't available.
  const matches = exact.length ? exact : eligible.map(f => f.name);
  const best = eligible.find(f => f.name === (preview ?? matches[0]));
  const changeFilter = setter => value => {
    setPreview(null);
    setter(value);
  };

  return (
    <section id="finder" aria-labelledby="finder-title" style={{ "--pick": best.accent }}>
      <h2 id="finder-title">Find your <span>Monster</span></h2>
      <div className="finder-controls">
        <Choices label="Sugar type" options={["Any", "Zero sugar"]} current={sugar} onChange={changeFilter(setSugar)} />
        <Choices label="Taste" options={Object.keys(tastes)} current={taste} onChange={changeFilter(setTaste)} />
      </div>
      <p className="finder-hint" id="lineup-hint">
        {matches.length > 1 ? "Pick a lit can to compare flavors" : "One matching flavor"}
      </p>
      <div className="finder-lineup" role="group" aria-label="Matching flavors" aria-describedby="lineup-hint">
        {flavorlists.map(f => (
          <button type="button" key={f.name} style={{ "--light": f.accent }}
            disabled={!matches.includes(f.name) || matches.length === 1}
            aria-label={`Preview ${f.name}`} aria-pressed={f === best}
            onClick={() => setPreview(f.name)}
            className={f === best ? "featured" : matches.includes(f.name) ? "match" : ""}>
            <img src={`/images/${f.drink}`} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        <p>{!exact.length ? "No exact taste match · Zero sugar alternative" : best.name === matches[0] ? "Best match" : "Your pick"}</p>
        <h3>{best.name}</h3>
        <div>{best.notes.join(" · ")}</div>
        {matches.length > 1 && <span className="sr-only">Other options: {matches.filter(name => name !== best.name).join(", ")}</span>}
      </div>
      <a href="#choose-energy" onClick={() => selectFlavor(best.name)}>
        Select {best.name} <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
