import type { SoilAnalysisResult } from '../types/analysis';
import type { Recommendation } from '../types/recommendation';
import type { SoilParameters } from '../types/soil';

/**
 * Generates general, non-prescriptive soil-management guidance.
 * Never fabricates exact fertilizer dosages (e.g., kg/ha) or crop-specific prescriptions.
 */
export function generateRecommendations(
  params: SoilParameters,
  analysis: SoilAnalysisResult
): Recommendation[] {
  const recs: Recommendation[] = [];

  // 1. Irrigation & Drainage Guidance
  if (params.moisture < 20) {
    recs.push({
      id: 'rec-irrigation-dry',
      category: 'irrigation',
      priority: params.moisture < 15 ? 'high' : 'medium',
      title: 'Evaluate Irrigation Scheduling & Surface Mulching',
      guidance:
        'Check root-zone moisture manually before scheduling irrigation. In porous upland laterites, organic surface mulching helps conserve moisture and reduce evaporation between watering cycles.',
      whyTriggered: `Soil Moisture = ${params.moisture.toFixed(1)}% VWC (below 20% illustrative dry threshold).`,
      limitationNote:
        'Actual irrigation volume depends on crop rooting depth, soil bulk density, and local weather—not VWC% alone.',
    });
  } else if (params.moisture > 65) {
    recs.push({
      id: 'rec-irrigation-drainage',
      category: 'irrigation',
      priority: 'high',
      title: 'Inspect Surface & Subsurface Drainage',
      guidance:
        'Pause supplemental irrigation and check field drainage channels to prevent prolonged waterlogging, root oxygen stress, and surface runoff.',
      whyTriggered: `Soil Moisture = ${params.moisture.toFixed(1)}% VWC (above 65% illustrative saturation band).`,
      limitationNote:
        'Lowland paddy terraces may intentionally hold standing water depending on crop stage; interpret moisture in plot context.',
    });
  }

  // 2. Soil Acidity Guidance
  if (params.ph < 5.5) {
    recs.push({
      id: 'rec-acidity-lab-lime',
      category: 'acidity',
      priority: params.ph < 5.0 ? 'high' : 'medium',
      title: 'Schedule Laboratory Buffer-pH Test for Acidity Management',
      guidance:
        'Acidic laterite soils can limit nutrient availability and increase Fe/Al phosphorus fixation. Submit a composite soil sample to an agricultural lab (such as a local KVK) to determine whether agricultural liming or organic buffering is appropriate.',
      whyTriggered: `Soil pH = ${params.ph.toFixed(2)} (below 5.50 illustrative acidic threshold; status: ${analysis.parameters.ph.bandLabel}).`,
      limitationNote:
        'Exact lime requirement cannot be calculated from pH alone; it requires lab buffer-pH and soil texture/organic-matter analysis.',
    });
  } else if (params.ph > 7.5) {
    recs.push({
      id: 'rec-acidity-alkaline-check',
      category: 'acidity',
      priority: 'medium',
      title: 'Verify Probe Calibration & Check for Alkalinity Factors',
      guidance:
        'Re-verify the pH sensor in pH 4.0 and 7.0 buffer solutions. If confirmed alkaline in the lab, incorporate composted organic matter and monitor micronutrient availability.',
      whyTriggered: `Soil pH = ${params.ph.toFixed(2)} (above 7.50 illustrative threshold).`,
      limitationNote:
        'Natural Dakshina Kannada laterites are rarely alkaline; high readings often reflect sensor drift or localized ash/lime residues.',
    });
  }

  // 3. Salinity / EC Guidance
  if (params.ec > 2.0) {
    recs.push({
      id: 'rec-salinity-ec-high',
      category: 'salinity',
      priority: 'high',
      title: 'Assess Salt Accumulation & Water Quality',
      guidance:
        'Elevated electrical conductivity suggests concentrated soluble salts. Avoid adding soluble mineral inputs until confirmed, and check irrigation water EC and drainage.',
      whyTriggered: `EC = ${params.ec.toFixed(2)} dS/m (above 2.00 dS/m illustrative threshold).`,
      limitationNote:
        'Bulk EC varies strongly with soil moisture and temperature; confirm with a temperature-compensated lab 1:2 or saturated-paste extract.',
    });
  }

  // 4. Monsoon Nutrient Stewardship (Leaching / Low NPK)
  if (params.moisture > 55 && (params.n < 60 || params.k < 70)) {
    recs.push({
      id: 'rec-nutrients-monsoon-stewardship',
      category: 'nutrients',
      priority: 'medium',
      title: 'Minimize Nutrient Loss During Heavy Rainfall',
      guidance:
        'Avoid broadcasting soluble nutrients just before intense rain spells. General stewardship practices include split timing during drier breaks, maintaining organic mulch, and using cover/contour bunds to slow runoff.',
      whyTriggered: `Moisture = ${params.moisture.toFixed(1)}% VWC (> 55%) paired with low illustrative N (${params.n.toFixed(0)} mg/kg) or K (${params.k.toFixed(0)} mg/kg).`,
      limitationNote:
        'This software does not prescribe fertilizer grades or exact dosages; consult local extension recommendations after lab testing.',
    });
  } else if (params.n < 45 || params.p < 15 || params.k < 60) {
    recs.push({
      id: 'rec-nutrients-organic-matter',
      category: 'nutrients',
      priority: 'info',
      title: 'Support Nutrient Retention & Organic Matter',
      guidance:
        'One or more illustrative NPK indicators are in the low band. Maintaining soil organic matter (compost, leaf litter, green manure) improves cation exchange capacity and helps buffer nutrients in lateritic soils.',
      whyTriggered: `Low illustrative reading detected (N=${params.n.toFixed(0)}, P=${params.p.toFixed(0)}, K=${params.k.toFixed(0)} mg/kg).`,
      limitationNote:
        'Portable NPK probes have high measurement uncertainty; never base exact application rates solely on field probe estimates.',
    });
  }

  // 5. Standing Verification & Calibration Guidance
  recs.push({
    id: 'rec-verification-lab',
    category: 'verification',
    priority: 'info',
    title: 'Confirm Field Screening With Accredited Lab Soil Testing',
    guidance:
      'Use portable readings for relative trend tracking across plots, and collect representative composite soil samples for periodic laboratory validation (Kjeldahl N, Bray-1/Olsen P, Ammonium Acetate K, and buffer pH).',
    whyTriggered:
      'Standard scientific verification step for all portable multi-parameter soil diagnostics.',
    limitationNote:
      'All SoilSync readings in this version are software simulations and educational demonstrations.',
  });

  return recs;
}
