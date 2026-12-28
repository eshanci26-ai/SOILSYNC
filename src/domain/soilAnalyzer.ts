import { PARAMETER_ORDER, SCIENTIFIC_METADATA } from '../data/scientificMetadata';
import type {
  CrossParameterInsight,
  ParameterAnalysis,
  SoilAnalysisResult,
} from '../types/analysis';
import type { ParameterKey, SoilParameters } from '../types/soil';
import { evaluateIllustrativeBand, formatParameterValue } from './parameterBands';

function buildParameterInterpretation(key: ParameterKey, value: number): string {
  switch (key) {
    case 'moisture':
      if (value < 15) {
        return 'Very dry root-zone moisture in the illustrative model. In porous Dakshina Kannada laterites, rapid drainage can accelerate moisture deficit during dry spells.';
      }
      if (value < 25) {
        return 'Low moisture band. Approaching dry conditions where water uptake and soluble nutrient transport slow down.';
      }
      if (value <= 45) {
        return 'Moderate moisture band. Generally favorable balance of pore water and aeration for typical loamy/lateritic profiles.';
      }
      if (value <= 65) {
        return 'High moisture band. Adequate water is present, though sustained levels in coarse laterites increase downward nutrient movement.';
      }
      return 'Saturated moisture band. Pore spaces are nearly water-filled, limiting root oxygen exchange and increasing monsoon runoff/leaching risk.';

    case 'ph':
      if (value < 5.0) {
        return 'Strongly acidic (illustrative band). Common in heavily leached coastal laterite soils; increases aluminum/iron solubility and phosphorus tie-up.';
      }
      if (value < 5.8) {
        return 'Moderately acidic. Typical of Dakshina Kannada foothills; monitor trend and verify with a laboratory buffer-pH test before planning soil conditioning.';
      }
      if (value <= 7.2) {
        return 'Near-neutral illustrative band, where most macronutrients remain broadly soluble without severe acid-fixation stress.';
      }
      if (value <= 7.8) {
        return 'Mildly alkaline band. Micronutrients such as iron, zinc, and manganese may become less soluble.';
      }
      return 'Alkaline band. Uncommon in natural coastal laterites; check for over-liming, localized ash/amendment buildup, or probe calibration drift.';

    case 'ec':
      if (value < 0.2) {
        return 'Very low bulk EC, indicating low dissolved ion concentration—often observed in heavily rain-leached soils.';
      }
      if (value <= 1.0) {
        return 'Normal illustrative EC band, reflecting moderate dissolved salts without apparent salinity stress.';
      }
      if (value <= 2.0) {
        return 'Elevated EC band. Dissolved salts are accumulating; interpret alongside moisture because drying concentrates ions in pore water.';
      }
      return 'High salinity / EC band (> 2.00 dS/m). Elevated osmotic potential can restrict root water uptake; verify with a lab 1:2 or saturated-paste EC test.';

    case 'n':
      if (value < 50) {
        return 'Low illustrative nitrogen reading. Nitrate-N is highly mobile and readily leached during heavy monsoon rains.';
      }
      if (value <= 120) {
        return 'Moderate illustrative nitrogen band. Remember that portable probe readings are approximations requiring lab confirmation.';
      }
      return 'High illustrative nitrogen band. Avoid unnecessary surface applications prior to heavy rainfall to minimize leaching loss.';

    case 'p':
      if (value < 15) {
        return 'Low illustrative available phosphorus reading. In acidic laterites, phosphate is frequently fixed by iron and aluminum oxides.';
      }
      if (value <= 40) {
        return 'Moderate illustrative phosphorus band. Lab Bray-1 (for acidic soils) or Olsen extraction is needed for reliable assessment.';
      }
      return 'High illustrative phosphorus band. Verify with laboratory testing before making management changes.';

    case 'k':
      if (value < 60) {
        return 'Low illustrative potassium reading. Coarse lateritic soils with low cation exchange capacity can lose K+ during intense rainfall.';
      }
      if (value <= 150) {
        return 'Moderate illustrative potassium band.';
      }
      return 'High illustrative potassium band. Confirm with lab Ammonium Acetate extraction if unexpected.';
  }
}

function buildCrossParameterInsights(
  params: SoilParameters
): CrossParameterInsight[] {
  const insights: CrossParameterInsight[] = [];

  if (params.ph < 5.5 && params.p < 20) {
    insights.push({
      id: 'insight-acidity-p-fixation',
      title: 'Laterite Acidity & Phosphorus Fixation Risk',
      severity: 'critical',
      involvedParameters: ['ph', 'p'],
      explanation:
        'In acidic laterite soils (rich in iron and aluminum oxides), dissolved phosphate readily binds to Fe/Al surfaces, reducing plant availability even when total soil P is present.',
      whyTriggered: `pH = ${params.ph.toFixed(2)} (< 5.50) and P = ${params.p.toFixed(0)} mg/kg (< 20 mg/kg).`,
    });
  }

  if (params.moisture > 55 && (params.n < 60 || params.k < 70)) {
    insights.push({
      id: 'insight-monsoon-leaching',
      title: 'High-Moisture Nutrient Leaching Pattern',
      severity: 'caution',
      involvedParameters: ['moisture', 'n', 'k'],
      explanation:
        'Elevated soil moisture in permeable coastal soils accelerates downward leaching of mobile nitrate-N and exchangeable K+, especially during monsoon spells.',
      whyTriggered: `Moisture = ${params.moisture.toFixed(1)}% VWC (> 55%) with N = ${params.n.toFixed(0)} mg/kg, K = ${params.k.toFixed(0)} mg/kg.`,
    });
  }

  if (params.ec > 1.8 && params.moisture < 25) {
    insights.push({
      id: 'insight-ec-drying-concentration',
      title: 'Elevated EC Amplified by Low Moisture',
      severity: 'critical',
      involvedParameters: ['ec', 'moisture'],
      explanation:
        'As soil dries, dissolved salts concentrate in a smaller volume of pore water, increasing osmotic stress on roots and raising apparent EC.',
      whyTriggered: `EC = ${params.ec.toFixed(2)} dS/m (> 1.80) and Moisture = ${params.moisture.toFixed(1)}% VWC (< 25%).`,
    });
  }

  if (params.ph < 5.2 && params.ec < 0.25) {
    insights.push({
      id: 'insight-base-poor-leached',
      title: 'Base-Poor, Strongly Leached Profile',
      severity: 'info',
      involvedParameters: ['ph', 'ec'],
      explanation:
        'Simultaneously low pH and very low EC often indicate low soluble ionic strength after sustained rainfall has washed out basic cations (Ca2+, Mg2+, K+).',
      whyTriggered: `pH = ${params.ph.toFixed(2)} (< 5.20) and EC = ${params.ec.toFixed(2)} dS/m (< 0.25).`,
    });
  }

  return insights;
}

export function analyzeSoilParameters(
  params: SoilParameters
): SoilAnalysisResult {
  const parameters = {} as Record<ParameterKey, ParameterAnalysis>;
  let cautionCount = 0;
  let criticalCount = 0;

  for (const key of PARAMETER_ORDER) {
    const meta = SCIENTIFIC_METADATA[key];
    const value = params[key];
    const band = evaluateIllustrativeBand(key, value);

    if (band.status === 'caution') cautionCount += 1;
    if (band.status === 'critical') criticalCount += 1;

    parameters[key] = {
      key,
      label: meta.label,
      value,
      unit: meta.unit,
      status: band.status,
      bandLabel: band.bandLabel,
      whatItRepresents: meta.whatItRepresents,
      interpretation: buildParameterInterpretation(key, value),
      influencingFactors: meta.influencingFactors,
      limitations: meta.limitations,
    };
  }

  const crossInsights = buildCrossParameterInsights(params);

  let overallSummary: string;
  if (criticalCount > 0) {
    overallSummary = `${criticalCount} parameter(s) fall in an illustrative critical band (${cautionCount} in caution). Review cross-parameter interactions and confirm with laboratory soil testing.`;
  } else if (cautionCount > 0) {
    overallSummary = `${cautionCount} parameter(s) fall in an illustrative caution band, with remaining readings within moderate demo ranges.`;
  } else {
    overallSummary = `All 6 parameters (${PARAMETER_ORDER.map((k) => `${SCIENTIFIC_METADATA[k].shortLabel}: ${formatParameterValue(k, params[k])} ${SCIENTIFIC_METADATA[k].unit}`).join(', ')}) fall within illustrative moderate/optimal demo bands.`;
  }

  return {
    evaluatedAt: new Date().toISOString(),
    parameters,
    crossInsights,
    overallSummary,
    disclaimer:
      'Software-generated educational analysis using illustrative demo thresholds. Portable NPK/EC/moisture sensors require site-specific calibration and do not replace accredited laboratory testing.',
  };
}
