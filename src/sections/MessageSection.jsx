// A continuous ribbon with two peaks framing the type.
const waves = Array.from({ length: 35 }, (_, index) => {
  const offset = index / 34;
  return Array.from({ length: 161 }, (_, i) => {
    const x = i / 160;
    const envelope = Math.sin(3 * Math.PI * x) ** 2;
    const y = Math.sin(x * 24 + offset * 2.7) * (0.12 + envelope) +
      Math.sin(x * 11 - offset * 3) * 0.4;
    return (i ? "L" : "M") + i * 10 + "," + (300 + y * 166).toFixed(1);
  }).join("");
});

export default function MessageSection() {
  return (
    <section id="about" className="manifesto">
      <svg viewBox="0 0 1600 600" preserveAspectRatio="none" aria-hidden="true">
        {waves.map(d => <path key={d} d={d} />)}
      </svg>
      <div className="msg-wrapper">
        <p>It starts with a sip.</p>
        <h2>You feel it <em>building.</em></h2>
        <a href="#flavors" className="message-next-link">Explore the lineup ↓</a>
      </div>
    </section>
  );
}
