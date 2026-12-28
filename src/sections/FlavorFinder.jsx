import { useRef, useState } from "react";
import { flavorlists } from "../constants";
import { selectFlavor } from "../utils/selectFlavor";

// Ordered preferences based on the existing notes and bestFor descriptions.
// The first entry is the featured pick when several cans fit.
const tastes = {
  Original: ["Original"],
  Citrus: ["Zero Ultra", "Original", "Pipeline Punch", "Ultra Paradise"],
  "Tropical fruit": ["Mango Loco", "Pipeline Punch"],
  "Kiwi & lime": ["Ultra Paradise"],
};

function Choices({ label, options, current, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
  const dialog = useRef(null);
  const [zeroOnly, setZeroOnly] = useState(false);
  const [taste, setTaste] = useState("Original");
  const [preview, setPreview] = useState(null);
  const eligible = flavorlists.filter(f => !zeroOnly || f.notes.includes("Zero sugar"));
  const exact = tastes[taste].filter(name => eligible.some(f => f.name === name));
  // Keep the sugar constraint even when the requested taste isn't available.
  const matches = exact.length ? exact : eligible.map(f => f.name);
  const best = eligible.find(f => f.name === (preview ?? matches[0]));

  return (
    <>
      <button type="button" className="finder-trigger" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>Help me choose</button>
      <dialog ref={dialog} id="finder" aria-labelledby="finder-title" style={{ "--pick": best.accent }}>
        <button className="finder-close" aria-label="Close flavor finder" type="button"
          onClick={() => dialog.current.close()}>×</button>
        <h2 id="finder-title">Pick a <span>flavor.</span></h2>
        <div className="finder-controls">
          <Choices label="What are you craving?" options={Object.keys(tastes)} current={taste} onChange={value => { setPreview(null); setTaste(value); }} />
          <label className="zero-filter">
            <input type="checkbox" checked={zeroOnly} onChange={event => { setPreview(null); setZeroOnly(event.target.checked); }} />
            Zero sugar only
          </label>
        </div>
        <p className="finder-hint" id="lineup-hint">
          {matches.length > 1 ? "Pick a highlighted can to see its flavor notes." : null}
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
          <p>{!exact.length ? "No exact match. Try this zero sugar alternative." : best.name === matches[0] ? "Your match" : "Your pick"}</p>
          <h3>{best.name}</h3>
          <div>{best.notes.join(" · ")}</div>
          {matches.length > 1 && <span className="sr-only">Other options: {matches.filter(name => name !== best.name).join(", ")}</span>}
        </div>
        <a href="#choose-energy" onClick={() => { dialog.current.close(); selectFlavor(best.name); }}>
          Choose {best.name} <span aria-hidden="true">→</span>
        </a>
      </dialog>
    </>
  );
}
