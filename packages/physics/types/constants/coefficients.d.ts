// GENERATED — do not edit. Regenerate: node tools/constants/generate.mjs --write
// The fitted coefficients' shapes for TypeScript consumers (§2g); values live
// in coefficients.js, emitted VERBATIM from the fit artifacts under data/.

export declare const COEFFICIENTS_HASH: "f0a6810aa138cd78";

export declare const FITTED_COEFFICIENTS: {
  readonly CLIMATE_FORMULA_COEFFS: {
    "config": {
      "L1_lines": Array<{
        "family": string;
        "label": string;
        "arcsecPerYr": number;
        "periodKyr": number;
        "relAmp": number;
      }>;
      "L1_source": string;
      "L2_periods_kyr": {
        "405-kyr (fundamental)": number;
        "202-kyr (2nd harmonic)": number;
        "135-kyr (3rd harmonic)": number;
      };
      "L3_transitions_ma": {
        "PETM": number;
        "EOT": number;
        "Mi-1": number;
        "MMCT": number;
        "iNHG": number;
        "MPT": number;
      };
      "description": string;
    };
    "regimes": {
      "lr04-post-mpt": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": unknown[];
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
      "lr04-inhg-mpt": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": unknown[];
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
      "lr04-pre-inhg": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": unknown[];
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
      "lr04-full": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": Array<{
          "label": string;
          "t_kyr": number;
          "beta": number;
        }>;
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
      "cenogrid-d18o": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": Array<{
          "label": string;
          "t_kyr": number;
          "beta": number;
        }>;
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
      "cenogrid-d13c": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": Array<{
          "label": string;
          "t_kyr": number;
          "beta": number;
        }>;
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
      "epica-co2": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": unknown[];
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
        "carbon_amplification_ratios": {
          "19.0015": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "19.1555": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "22.4453": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "23.1933": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "23.7601": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "27.2653": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "28.8383": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "29.0007": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "29.6129": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "29.8048": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "39.5484": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "40.2213": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "40.9157": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "41.6361": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "53.6034": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "94.8779": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "96.8490": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "98.8439": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "101.0051": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "103.1238": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "105.1372": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "110.0293": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "123.8462": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "130.6910": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "134.4960": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "405.6256": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "202.8128": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
          "135.2085": {
            "period_kyr": number;
            "lr04_post_mpt_amp": number;
            "epica_amp": number;
            "ratio": number;
            "label": string;
          };
        };
      };
      "cenco2pip": {
        "label": string;
        "regime": string;
        "window_kyr": [number, number];
        "n_samples": number;
        "intercept": number;
        "L1": Array<{
          "period_kyr": number;
          "label": string;
          "a": number;
          "b": number;
        }>;
        "L2": unknown[];
        "L3": Array<{
          "label": string;
          "t_kyr": number;
          "beta": number;
        }>;
        "denormalization": {
          "y_mean": number;
          "y_std": number;
          "trend_slope": number;
          "trend_intercept": number;
        };
        "r2": {
          "l1_only": number;
          "l1_l2": number;
          "l1_l2_l3": number;
          "delta_l2": number;
          "delta_l3": number;
        };
      };
    };
    "meta": {
      "script": string;
      "consumer": string;
      "stitched_lr04_r2": number;
      "stitched_lr04_note": string;
    };
  };
  readonly DT_ANCHOR: {
    "deltaTStartSeconds": number;
    "usnoTargetLodSeconds": number;
  };
  readonly DT_RESONATOR: {
    "display_name": string;
    "driver": string;
    "functional_class": string;
    "kick_epochs_year": [number, number];
    "kick_coefficients_s": Array<{
      "cos": number;
      "sin": number;
    }>;
    "T0_yr": number;
    "Q": number;
    "rms_s": number;
    "raw_at_j2000_s": number;
    "lod_raw_at_j2000_s_per_day": number;
    "regeneration_rule": string;
    "status": string;
    "impulse_consistent": boolean;
    "drive_tones": Array<{
      "pair": string;
      "period_yr": number;
      "phi_locked_rad": number;
      "amp_s": number;
      "retired": string;
    }>;
  };
  readonly DT_STACK: {
    "bond": {
      "lattice_n": number;
      "period_yr": number;
      "cos_coeff_s": number;
      "sin_coeff_s": number;
      "raw_at_j2000_s": number;
      "amplitude_s": number;
      "phase_deg": number;
      "source": string;
      "joint_mode": boolean;
      "target_amp_source": string;
    };
    "hallstatt": {
      "lattice_n": number;
      "period_yr": number;
      "cos_coeff_s": number;
      "sin_coeff_s": number;
      "raw_at_j2000_s": number;
      "amplitude_s": number;
      "phase_deg": number;
      "target_amp_source": string;
      "joint_mode": boolean;
    };
    "jose5": {
      "lattice_n": number;
      "period_yr": number;
      "cos_coeff_s": number;
      "sin_coeff_s": number;
      "raw_at_j2000_s": number;
      "amplitude_s": number;
      "phase_deg": number;
      "target_amp_source": string;
      "joint_mode": boolean;
    };
    "jose4": {
      "lattice_n": number;
      "period_yr": number;
      "cos_coeff_s": number;
      "sin_coeff_s": number;
      "raw_at_j2000_s": number;
      "amplitude_s": number;
      "phase_deg": number;
      "target_amp_source": string;
      "joint_mode": boolean;
    };
  };
  readonly GIA_RATE_POSTERIOR: {
    "giaOnlyJ2RateJ2000PerYr": number;
    "posteriorSigmaPerYr": number;
  };
  readonly ICE_THRESHOLD: {
    "form": string;
    "forcing": string;
    "parameters": string;
    "windowKyr": [number, number];
    "i0RefSd": number;
    "i1Sd": number;
    "tauIKyr": number;
    "tauGKyr": number;
    "tauFKyr": number;
    "truncationA": number;
    "forcingMeanWm2": number;
    "forcingSdWm2": number;
    "truncatedMean": number;
    "truncatedSd": number;
    "co2SlopeWm2PerLn": number;
    "co2RefPpm": number;
    "seaLevelInterceptM": number;
    "seaLevelPerUnitM": number;
    "stateJ2000": {
      "regime": string;
      "v": number;
    };
    "startState": {
      "kyrBP": number;
      "regime": string;
      "v": number;
    };
  };
  readonly MEEUS_DISTANCE_TERMS: {
    "meanKm": number;
    "terms": Array<number[]>;
  };
  readonly MEEUS_LATITUDE_TERMS: Array<number[]>;
  readonly MEEUS_LONGITUDE_TERMS: Array<number[]>;
};
