import { useEffect, useRef, useState } from "react";
import { DesignSvg } from "../design/DesignSvg.jsx";

// "Як працює SDR-платформа" signal-chain diagram. Laid out on the Figma 628 × 600 canvas with the
// Figma coordinates, then scaled to the available width so text and connectors stay aligned.
const W = 628;
const H = 600;

// inset as Figma percentages: [top, right, bottom, left]
const inset = ([t, r, b, l]) => ({ top: `${t}%`, right: `${r}%`, bottom: `${b}%`, left: `${l}%` });

function Vector({ name, outer, inner }) {
  return (
    <span className="sdr-abs" style={inset(outer)}>
      <span className="sdr-abs" style={inner}>
        <DesignSvg name={name} />
      </span>
    </span>
  );
}

// Icon inside the 32px glyph box: outer and inner insets as exported by Figma.
const GLYPHS = {
  antenna: [[18.75, 15.63, 15.63, 15.63], [-4.76, -4.55]],
  amplify: [[18.75, 18.75, 18.75, 21.88], [-5, -5.26]],
  filter: [[21.88, 12.5, 21.88, 12.5], [-5.56, -4.17]],
  "digital-filter": [[26.56, 12.5, 26.56, 12.5], [-6.67, -4.17]],
  "freq-shift": [[15.63, 15.63, 15.63, 15.63], [-4.55, -4.55]],
  demod: [[28.13, 12.5, 28.13, 12.5], [-7.14, -4.17]],
  analysis: [[21.88, 15.63, 18.75, 18.75], [-5.26, -4.76]],
};

function Glyph({ name }) {
  const [outer, [v, h]] = GLYPHS[name];
  return (
    <span className="sdr-glyph-art">
      <Vector name={`sdr/${name}`} outer={outer} inner={inset([v, h, v, h])} />
    </span>
  );
}

// Arrows are zero-height lines; the exported SVG overhangs by 5.89px above and below.
const arrowInner = (side) => ({ top: "-5.89px", bottom: "-5.89px", left: `${side}%`, right: `${side}%` });

function Step({ left, top, width = 144, boxLeft = 47, label, glyph, adc, arrow }) {
  return (
    <div className="sdr-step" style={{ left, top, width }}>
      <span className="sdr-glyph" style={{ left: boxLeft }}>
        {glyph ? <Glyph name={glyph} /> : null}
        {adc ? <span className="sdr-adc">{adc}</span> : null}
      </span>
      <span className="sdr-step-label">
        {label.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
      {arrow ? <Vector name={arrow.name} outer={arrow.outer} inner={arrowInner(arrow.side)} /> : null}
    </div>
  );
}

export function SdrDiagram({ copy }) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / W)));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const [antenna, amplify, filter, digitize] = copy.hardwareSteps;
  const [digitalFilter, freqShift, demod, analysis] = copy.softwareSteps;
  const hwArrow = { name: "sdr/arrow-hw", outer: [25.51, -40.97, 74.49, 72.92], side: -0.82 };
  const swRight = { name: "sdr/arrow-sw", outer: [25.51, -26.39, 74.49, 72.92], side: -1.04 };
  const swLeft = { name: "sdr/arrow-sw", outer: [25.51, 72.92, 74.49, -26.39], side: -1.04 };

  return (
    <div className="sdr-diagram" ref={frameRef} style={{ height: H * scale }} aria-hidden="true">
      <div className="sdr-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <div className="sdr-panel sdr-panel-hw" />
        <span className="sdr-abs sdr-panel-sw" style={{ left: 0, top: 234, width: 580, height: 175 }}>
          <DesignSvg name="sdr/software-panel" />
        </span>

        <Vector name="sdr/connector-right" outer={[14.17, 3.18, 67.67, 68.95]} inner={inset([-0.73, -0.46, -0.73, -0.46])} />
        <Vector name="sdr/connector-left" outer={[32.33, 60.51, 46.83, 3.18]} inner={inset([-0.64, -0.35, -4.71, -0.35])} />
        <Vector name="sdr/connector-out" outer={[53.17, 3.18, 10.33, 73.41]} inner={inset([-0.37, -0.54, -2.69, -0.54])} />
        <Vector name="sdr/arrow-first" outer={[14.17, 73.89, 85.83, 9.55]} inner={arrowInner(-0.77)} />

        <p className="sdr-title" style={{ left: 126, top: 16 }}>{copy.hardware}</p>
        <p className="sdr-stream">{copy.stream}</p>
        <p className="sdr-title" style={{ left: 32, top: 250 }}>{copy.software}</p>

        <Step left={-8} top={60} width={68} boxLeft={10} label={[antenna]} glyph="antenna" />
        <Step left={125} top={60} label={[amplify]} glyph="amplify" arrow={hwArrow} />
        <Step left={289} top={60} label={[filter]} glyph="filter" arrow={hwArrow} />
        <Step left={453} top={60} label={[digitize]} adc={copy.adc} />

        <Step left={3} top={294} label={digitalFilter} glyph="digital-filter" arrow={swRight} />
        <Step left={146} top={294} label={freqShift} glyph="freq-shift" />
        <Step left={289} top={294} label={demod} glyph="demod" arrow={swLeft} />
        <Step left={432} top={294} label={analysis} glyph="analysis" arrow={swLeft} />

        <div className="sdr-detector">
          <div>
            <p className="sdr-detector-label">{copy.detectorLabel}</p>
            <p className="sdr-detector-name">{copy.detectorName}</p>
          </div>
          <DesignSvg name="sdr/detector-glyph" className="sdr-detector-glyph" />
        </div>
      </div>
    </div>
  );
}
