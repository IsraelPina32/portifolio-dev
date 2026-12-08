const BEAMS = [
  { left: "8%", width: "6%", delay: "0s" },
  { left: "27%", width: "3%", delay: "1.8s" },
  { left: "46%", width: "9%", delay: "0.9s" },
  { left: "71%", width: "12%", delay: "2.6s" },
  { left: "90%", width: "4%", delay: "3.7s" },
];

/**
 * Cortina de fios de luz verticais em cinza claro, com feixes que pulsam
 * e um piso pontilhado em perspectiva.
 */
export const LightCurtain = ({ className = "" }: { className?: string }) => (
  <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
    {/* Fios finos por toda a seção */}
    <div className="absolute inset-0 light-curtain" />

    {/* Feixes mais claros, como no palco */}
    {BEAMS.map((beam) => (
      <div
        key={beam.left}
        className="absolute top-0 bottom-[14%] light-beam light-curtain"
        style={{
          left: beam.left,
          width: beam.width,
          animationDelay: beam.delay,
          backgroundColor: "hsl(0 0% 85% / 0.05)",
          maskImage: "linear-gradient(to bottom, transparent, #000 25%, #000 80%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 25%, #000 80%, transparent)",
        }}
      />
    ))}

    {/* Piso de pontos de luz */}
    <div
      className="absolute inset-x-[-25%] bottom-0 h-[22%] light-floor"
      style={{
        maskImage: "linear-gradient(to top, #000, transparent)",
        WebkitMaskImage: "linear-gradient(to top, #000, transparent)",
      }}
    />
  </div>
);
