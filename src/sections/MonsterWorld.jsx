import { useState } from "react";
import { cover, introMix, worlds } from "../constants";
import "./world.css";

export default function MonsterWorld() {
  const [mix, setMix] = useState(introMix);
  return (
    <section id="world" className="world" aria-labelledby="world-title">
      <div className="world-header">
        <h2 id="world-title">The Monster <em>World.</em></h2>
        <p>Choose a cover for each claw. Watch the full films on YouTube.</p>
      </div>
      <div className="world-films">
        {worlds.map(({ name, films }, i) => {
          const film = films[mix[i] === "B" ? 1 : 0];
          return (
            <article key={name}>
              <a href={"https://www.youtube.com/watch?v=" + film.id} target="_blank" rel="noopener noreferrer"
                aria-label={"Watch " + film.title + " on YouTube (new tab)"}>
                <div className="world-photo">
                  <img src={cover(film)} loading="lazy" alt="" />
                  <span aria-hidden="true">▶</span>
                </div>
                <h3>{name} <span aria-hidden="true">↗</span></h3>
                <p aria-live="polite">{film.title}</p>
              </a>
              <div role="group" aria-label={name + " cover"}>
                {films.map((option, j) => {
                  const letter = j ? "B" : "A";
                  return <button key={option.id} type="button" aria-pressed={mix[i] === letter}
                    aria-label={name + " " + letter + " " + option.title}
                    onClick={() => setMix(mix.slice(0, i) + letter + mix.slice(i + 1))}>
                    {letter}<img src={cover(option)} alt="" loading="lazy" />
                  </button>;
                })}
              </div>
            </article>
          );
        })}
      </div>
      <a className="world-replay" href={"?mix=" + mix}>Preview intro · {mix} ↗</a>
    </section>
  );
}
