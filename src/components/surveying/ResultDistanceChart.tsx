import { useMemo } from "react";
import { formatInchesChartDecimal } from "../../lib/surveying/units";

export interface ResultDistanceChartProps {
  getResultY: (distanceX: number) => number;
  highlightDistanceX: number;
  highlightResultY: number;
  maxDistanceX: number;
  xAxisLabel: string;
  yAxisUnit: string;
  xTickInterval?: number;
  /** Explicit Y-axis data maximum (from calculated result + curve end). */
  yAxisDataMax?: number;
}

const CHART_WIDTH = 560;
const CHART_HEIGHT = 280;
const MARGIN = { top: 20, right: 20, bottom: 44, left: 56 };

function niceMax(value: number): number {
  if (value <= 0) {
    return 10;
  }
  const padded = value * 1.15;
  const magnitude = Math.pow(10, Math.floor(Math.log10(padded)));
  return Math.ceil(padded / magnitude) * magnitude;
}

function defaultFormatYTick(tick: number): string {
  return tick < 10 ? tick.toFixed(1) : String(Math.round(tick));
}

export default function ResultDistanceChart({
  getResultY,
  highlightDistanceX,
  highlightResultY,
  maxDistanceX,
  xAxisLabel,
  yAxisUnit,
  xTickInterval = 50,
  yAxisDataMax,
}: ResultDistanceChartProps) {
  const plotWidth = CHART_WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;
  const decimalInches = yAxisUnit === "in";

  const chartData = useMemo(() => {
    const samples: { x: number; y: number }[] = [];
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const x = (maxDistanceX * i) / steps;
      samples.push({ x, y: getResultY(x) });
    }

    const sampledMaxY = samples.reduce(
      (max, sample) => Math.max(max, sample.y),
      0,
    );
    const dataMaxY = Math.max(
      yAxisDataMax ?? 0,
      highlightResultY,
      sampledMaxY,
    );

    const maxY = niceMax(dataMaxY);
    const yTickCount = 4;
    const yTicks = Array.from({ length: yTickCount + 1 }, (_, i) =>
      (maxY * i) / yTickCount,
    );

    const xScale = (x: number) => MARGIN.left + (x / maxDistanceX) * plotWidth;
    const yScale = (y: number) =>
      MARGIN.top + plotHeight - (y / maxY) * plotHeight;

    const pathD = samples
      .map((s, i) => {
        const cmd = i === 0 ? "M" : "L";
        return `${cmd} ${xScale(s.x).toFixed(2)} ${yScale(s.y).toFixed(2)}`;
      })
      .join(" ");

    const xTicks: number[] = [];
    for (let t = xTickInterval; t <= maxDistanceX; t += xTickInterval) {
      xTicks.push(t);
    }

    return { maxY, xScale, yScale, pathD, xTicks, yTicks };
  }, [
    getResultY,
    highlightResultY,
    maxDistanceX,
    plotWidth,
    plotHeight,
    xTickInterval,
    yAxisDataMax,
  ]);

  const { xScale, yScale, pathD, xTicks, yTicks } = chartData;

  const formatYTick = decimalInches
    ? formatInchesChartDecimal
    : defaultFormatYTick;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full max-w-full text-foreground"
        role="img"
        aria-label="Distance result chart"
      >
        <line
          x1={MARGIN.left}
          y1={MARGIN.top + plotHeight}
          x2={MARGIN.left + plotWidth}
          y2={MARGIN.top + plotHeight}
          className="stroke-border"
          strokeWidth={1}
        />
        <line
          x1={MARGIN.left}
          y1={MARGIN.top}
          x2={MARGIN.left}
          y2={MARGIN.top + plotHeight}
          className="stroke-border"
          strokeWidth={1}
        />

        {xTicks.map((tick) => {
          const x = xScale(tick);
          const yOnCurve = yScale(getResultY(tick));
          const yBase = yScale(0);
          return (
            <g key={tick}>
              <line
                x1={x}
                y1={yOnCurve}
                x2={x}
                y2={yBase}
                className="stroke-muted-foreground"
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.5}
              />
              <text
                x={x}
                y={CHART_HEIGHT - 12}
                textAnchor="middle"
                className="fill-muted-foreground"
                fontSize={11}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {yTicks.map((tick, index) => {
          const y = yScale(tick);
          return (
            <g key={`y-tick-${index}-${tick}`}>
              <line
                x1={MARGIN.left}
                y1={y}
                x2={MARGIN.left + plotWidth}
                y2={y}
                className="stroke-muted-foreground"
                strokeWidth={1}
                strokeDasharray="2 6"
                opacity={0.25}
              />
              <text
                x={MARGIN.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground"
                fontSize={10}
              >
                {formatYTick(tick)}
              </text>
            </g>
          );
        })}

        <path
          d={pathD}
          fill="none"
          className="stroke-primary"
          strokeWidth={2}
        />

        <circle
          cx={xScale(highlightDistanceX)}
          cy={yScale(highlightResultY)}
          r={5}
          className="fill-primary stroke-background"
          strokeWidth={2}
        />

        <text
          x={MARGIN.left + plotWidth / 2}
          y={CHART_HEIGHT - 2}
          textAnchor="middle"
          className="fill-foreground"
          fontSize={12}
        >
          {xAxisLabel}
        </text>

        <text
          x={14}
          y={MARGIN.top + plotHeight / 2}
          textAnchor="middle"
          className="fill-foreground"
          fontSize={12}
          transform={`rotate(-90 14 ${MARGIN.top + plotHeight / 2})`}
        >
          {yAxisUnit}
        </text>
      </svg>
    </div>
  );
}
