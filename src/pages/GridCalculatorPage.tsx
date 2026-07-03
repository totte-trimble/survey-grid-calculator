import { useCallback, useMemo, useState } from "react";
import ModusAlert from "../components/ModusAlert";
import ModusButton from "../components/ModusButton";
import ModusCard from "../components/ModusCard";
import ModusDropdownMenu from "../components/ModusDropdownMenu";
import ModusInputLabel from "../components/ModusInputLabel";
import ModusNumberInput from "../components/ModusNumberInput";
import ModusRadio from "../components/ModusRadio";
import ResultDistanceChart from "../components/surveying/ResultDistanceChart";
import type { MenuItem } from "../components/ModusMenu";
import {
  angleToRadians,
  arcsecondsToMilligons,
  formatArcseconds,
  formatMilligons,
  milligonsToArcseconds,
  radiansToArcseconds,
  radiansToMilligons,
} from "../lib/surveying/angles";
import {
  adjacentAndAngleToDistances,
  twoDistancesToAngle,
} from "../lib/surveying/gridTriangle";
import type {
  AngleFormat,
  CalculationMode,
  DistanceUnitSystem,
} from "../lib/surveying/types";
import {
  chartMaxPrimaryDistance,
  chartXAxisLabel,
  formatChartResultDistance,
  formatResultDistance,
  offsetDistanceLabel,
  offsetDistanceToMeters,
  primaryDistanceLabel,
  primaryDistanceToMeters,
  usFeetToMeters,
} from "../lib/surveying/units";

const MODE_OPTIONS: { value: CalculationMode; label: string }[] = [
  {
    value: "distance-angle-to-distance",
    label: "Distance + Angle \u2192 Distance",
  },
  {
    value: "two-distances-to-angle",
    label: "Two Distances \u2192 Angle",
  },
];

interface ChartConfig {
  getResultY: (distanceX: number) => number;
  highlightDistanceX: number;
  highlightResultY: number;
  maxDistanceX: number;
  xAxisLabel: string;
  yAxisUnit: string;
  yAxisDataMax: number;
}

function parseNumber(value: string): number | null {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function GridCalculatorPage() {
  const [mode, setMode] = useState<CalculationMode>(
    "distance-angle-to-distance",
  );
  const [angleFormat, setAngleFormat] = useState<AngleFormat>("mgon");
  const [unitSystem, setUnitSystem] = useState<DistanceUnitSystem>("metric");

  const [distanceA, setDistanceA] = useState("100");
  const [distanceB, setDistanceB] = useState("");
  const [angleValue, setAngleValue] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [chartConfig, setChartConfig] = useState<ChartConfig | null>(null);
  const [hasCalculated, setHasCalculated] = useState(false);

  const primaryUnit = primaryDistanceLabel(unitSystem);
  const offsetUnit = offsetDistanceLabel(unitSystem);

  const currentModeLabel =
    MODE_OPTIONS.find((o) => o.value === mode)?.label ?? "Select mode";

  const modeMenuItems: MenuItem[] = MODE_OPTIONS.map((o) => ({
    label: o.label,
    value: o.value,
    selected: mode === o.value,
  }));

  const handleModeSelect = useCallback(
    (event: CustomEvent<{ value: string }>) => {
      setMode(event.detail.value as CalculationMode);
      setError(null);
      setResult(null);
      setChartConfig(null);
      setHasCalculated(false);
    },
    [],
  );

  const handleUnitSystemChange = useCallback((system: DistanceUnitSystem) => {
    setUnitSystem(system);
    setError(null);
    setResult(null);
    setChartConfig(null);
    setHasCalculated(false);
    setDistanceB("");
  }, []);

  const angleConversionLabel = useMemo(() => {
    const parsed = parseNumber(angleValue);
    if (parsed === null || angleValue === "") {
      return null;
    }

    if (angleFormat === "mgon") {
      return formatArcseconds(milligonsToArcseconds(parsed));
    }

    return formatMilligons(arcsecondsToMilligons(parsed));
  }, [angleValue, angleFormat]);

  const handleCalculate = () => {
    setError(null);
    setResult(null);
    setChartConfig(null);
    setHasCalculated(true);

    const distAInput = parseNumber(distanceA);
    if (distAInput === null || distAInput <= 0) {
      setError("Enter a valid distance greater than zero.");
      return;
    }

    const distAM = primaryDistanceToMeters(distAInput, unitSystem);
    const maxDistX = chartMaxPrimaryDistance(distAInput, unitSystem);
    const xAxisLabel = chartXAxisLabel(unitSystem);

    if (mode === "distance-angle-to-distance") {
      const angle = parseNumber(angleValue);
      if (angle === null || angleValue === "") {
        setError("Enter a valid angle.");
        return;
      }

      const angleRad = angleToRadians(angleFormat, angle);

      if (Math.abs(angleRad) >= Math.PI / 2) {
        setError("Angle must be less than 100 gon (90\u00B0) for grid legs.");
        return;
      }

      const { opposite } = adjacentAndAngleToDistances(distAM, angleRad);
      const resultY = formatChartResultDistance(opposite, unitSystem);
      const maxDistM = primaryDistanceToMeters(maxDistX, unitSystem);
      const yAtMaxDistance = formatChartResultDistance(
        maxDistM * Math.tan(angleRad),
        unitSystem,
      );
      const yAxisDataMax = Math.max(resultY, yAtMaxDistance);

      setResult(`Distance: ${formatResultDistance(opposite, unitSystem)}`);
      setChartConfig({
        getResultY: (distanceX) => {
          const distanceM =
            unitSystem === "metric"
              ? distanceX
              : usFeetToMeters(distanceX);
          return formatChartResultDistance(
            distanceM * Math.tan(angleRad),
            unitSystem,
          );
        },
        highlightDistanceX: distAInput,
        highlightResultY: resultY,
        maxDistanceX: maxDistX,
        xAxisLabel,
        yAxisUnit: unitSystem === "metric" ? "mm" : "in",
        yAxisDataMax,
      });
      return;
    }

    const distBInput = parseNumber(distanceB);
    if (distBInput === null || distBInput <= 0) {
      setError("Enter a valid offset greater than zero.");
      return;
    }
    const distBM = offsetDistanceToMeters(distBInput, unitSystem);

    const angleRad = twoDistancesToAngle(distAM, distBM);
    const maxDistM = primaryDistanceToMeters(maxDistX, unitSystem);
    const angleLabel =
      angleFormat === "mgon"
        ? formatMilligons(radiansToMilligons(angleRad))
        : formatArcseconds(radiansToArcseconds(angleRad));

    setResult(`Angle: ${angleLabel}`);
    const yAtMaxDistance =
      angleFormat === "mgon"
        ? radiansToMilligons(twoDistancesToAngle(maxDistM, distBM))
        : radiansToArcseconds(twoDistancesToAngle(maxDistM, distBM));
    const yAxisDataMax = Math.max(
      angleFormat === "mgon"
        ? radiansToMilligons(angleRad)
        : radiansToArcseconds(angleRad),
      yAtMaxDistance,
    );

    setChartConfig({
      getResultY: (distanceX) => {
        if (distanceX <= 0) {
          return 0;
        }
        const distanceM =
          unitSystem === "metric" ? distanceX : usFeetToMeters(distanceX);
        const rad = twoDistancesToAngle(distanceM, distBM);
        return angleFormat === "mgon"
          ? radiansToMilligons(rad)
          : radiansToArcseconds(rad);
      },
      highlightDistanceX: distAInput,
      highlightResultY:
        angleFormat === "mgon"
          ? radiansToMilligons(angleRad)
          : radiansToArcseconds(angleRad),
      maxDistanceX: maxDistX,
      xAxisLabel,
      yAxisUnit: angleFormat === "mgon" ? "mgon" : "arcsec",
      yAxisDataMax,
    });
  };

  const showAngleInput = mode === "distance-angle-to-distance";
  const showDistanceB = mode === "two-distances-to-angle";

  const angleInputLabel =
    angleFormat === "mgon"
      ? "Known Angle (mgon)"
      : "Known Angle (arcseconds)";

  const distanceAStep = unitSystem === "metric" ? 0.001 : 0.01;
  const distanceBStep = unitSystem === "metric" ? 1 : 0.001;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <div className="text-2xl font-bold text-foreground">
            Grid Calculator
          </div>
          <div className="text-sm text-muted-foreground">
            Horizontal grid calculations with angular precision reference.
          </div>
        </div>

        <ModusCard bordered padding="comfortable">
          <div className="space-y-6">
            <div className="space-y-2">
              <ModusInputLabel labelText="Calculation Mode" />
              <ModusDropdownMenu
                buttonVariant="outlined"
                buttonColor="secondary"
                menuPlacement="bottom-start"
                menuItems={modeMenuItems}
                onItemSelect={handleModeSelect}
                buttonContent={
                  <div className="flex items-center justify-between w-full min-w-[240px] px-3 py-2 gap-2">
                    <div className="flex-1 text-left text-base font-medium text-foreground">
                      {currentModeLabel}
                    </div>
                    <i className="modus-icons text-base flex-shrink-0">
                      expand_more
                    </i>
                  </div>
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <ModusInputLabel labelText="Angle Format" />
                <div className="flex flex-col gap-2">
                  <ModusRadio
                    inputId="angle-mgon"
                    label="Milligons (mgon)"
                    name="angle-format"
                    value={angleFormat === "mgon"}
                    onInputChange={() => setAngleFormat("mgon")}
                  />
                  <ModusRadio
                    inputId="angle-arcseconds"
                    label='Arcseconds (")'
                    name="angle-format"
                    value={angleFormat === "arcseconds"}
                    onInputChange={() => setAngleFormat("arcseconds")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <ModusInputLabel labelText="Distance Units" />
                <div className="flex flex-col gap-2">
                  <ModusRadio
                    inputId="units-metric"
                    label="Metric (m / mm)"
                    name="distance-units"
                    value={unitSystem === "metric"}
                    onInputChange={() => handleUnitSystemChange("metric")}
                  />
                  <ModusRadio
                    inputId="units-us-survey"
                    label="US Survey (ft / in)"
                    name="distance-units"
                    value={unitSystem === "us-survey"}
                    onInputChange={() => handleUnitSystemChange("us-survey")}
                  />
                </div>
              </div>
            </div>

            <div className="border-top-default pt-6 space-y-4">
              <ModusNumberInput
                label={
                  showDistanceB
                    ? `Distance A (adjacent, ${primaryUnit})`
                    : `Known Distance (${primaryUnit})`
                }
                value={distanceA}
                onInputChange={setDistanceA}
                inputMode="decimal"
                step={distanceAStep}
                min={0}
                placeholder="100"
              />

              {showDistanceB && (
                <ModusNumberInput
                  label={`Distance B (opposite, ${offsetUnit})`}
                  value={distanceB}
                  onInputChange={setDistanceB}
                  inputMode="decimal"
                  step={distanceBStep}
                  min={0}
                  placeholder="0"
                />
              )}

              {showAngleInput && (
                <div className="space-y-2">
                  <ModusNumberInput
                    label={angleInputLabel}
                    value={angleValue}
                    onInputChange={setAngleValue}
                    inputMode="decimal"
                    step={0.0001}
                    min={0}
                    placeholder="0"
                  />
                  {angleConversionLabel && (
                    <div className="text-sm text-muted-foreground px-1">
                      Equivalent: {angleConversionLabel}
                    </div>
                  )}
                </div>
              )}
            </div>

            <ModusButton
              color="primary"
              size="lg"
              fullWidth
              onButtonClick={handleCalculate}
            >
              <div className="flex items-center justify-center gap-2">
                <i className="modus-icons">ruler</i>
                <div>Calculate</div>
              </div>
            </ModusButton>
          </div>
        </ModusCard>

        {error && (
          <ModusAlert variant="error" dismissible={false}>
            {error}
          </ModusAlert>
        )}

        {hasCalculated && result && (
          <ModusCard bordered padding="comfortable">
            <div className="space-y-3">
              <div className="text-lg font-semibold text-foreground">
                Result
              </div>
              <div className="text-base text-foreground bg-muted rounded-lg px-4 py-3">
                {result}
              </div>
            </div>
          </ModusCard>
        )}

        {chartConfig && (
          <ModusCard bordered padding="comfortable">
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="text-lg font-semibold text-foreground">
                  Result vs Distance
                </div>
                <div className="text-sm text-muted-foreground">
                  How the calculated value changes as distance increases
                </div>
              </div>
              <ResultDistanceChart
                getResultY={chartConfig.getResultY}
                highlightDistanceX={chartConfig.highlightDistanceX}
                highlightResultY={chartConfig.highlightResultY}
                maxDistanceX={chartConfig.maxDistanceX}
                xAxisLabel={chartConfig.xAxisLabel}
                yAxisUnit={chartConfig.yAxisUnit}
                yAxisDataMax={chartConfig.yAxisDataMax}
              />
            </div>
          </ModusCard>
        )}
      </div>
    </div>
  );
}
