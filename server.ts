import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = Number(process.env.PORT ?? 3000);

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'SWI-Cancer-Research/0.1 (Trusts Motion Metadata Client)',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function resolveDistPath(): string {
  const localDist = path.resolve(__dirname, 'dist');
  if (fs.existsSync(localDist)) {
    return localDist;
  }
  return path.resolve(__dirname, '..', 'dist');
}

export interface CreateAppOptions {
  isProduction?: boolean;
  enableVite?: boolean;
}

export async function createApp(options: CreateAppOptions = {}) {
  const isProduction =
    options.isProduction ??
    (process.env.NODE_ENV === 'production' || process.argv.includes('--prod'));
  const enableVite = options.enableVite ?? !isProduction;

  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      programme: 'SWI-CANCER-RESEARCH',
      runtime: 'node',
      nodeVersion: process.version,
      mode: isProduction ? 'production' : 'development',
    });
  });

  /**
   * DS-008: NCBI PubMed E-utilities metadata-first search
   * Invariant: Outage returns sourceStatus: 'UNAVAILABLE', epistemicStatus: 'UNKNOWN' (never FALSE).
   */
  app.get('/api/research/pubmed', async (req, res) => {
    const q = String(req.query.q ?? 'breast cancer drug resistance').trim();
    if (!q) {
      res.status(400).json({ error: 'Query parameter q is required.' });
      return;
    }

    try {
      const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(q)}&retmax=6&retmode=json`;
      const searchResp = await fetchWithTimeout(searchUrl);
      if (!searchResp.ok) {
        throw new Error(`PubMed HTTP ${searchResp.status}`);
      }
      const searchJson = (await searchResp.json()) as {
        esearchresult?: { idlist?: string[]; count?: string };
      };
      const ids = searchJson.esearchresult?.idlist ?? [];
      if (ids.length === 0) {
        res.json({
          sourceId: 'DS-008',
          institution: 'NCBI PubMed / PMC',
          sourceStatus: 'AVAILABLE',
          epistemicStatus: 'PRELIMINARY_OBSERVATION',
          totalCount: Number(searchJson.esearchresult?.count ?? 0),
          records: [],
        });
        return;
      }

      const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`;
      const summaryResp = await fetchWithTimeout(summaryUrl);
      if (!summaryResp.ok) {
        throw new Error(`PubMed summary HTTP ${summaryResp.status}`);
      }
      const summaryJson = (await summaryResp.json()) as {
        result?: Record<string, {
          uid?: string;
          title?: string;
          pubdate?: string;
          fulljournalname?: string;
          authors?: Array<{ name?: string }>;
        }>;
      };

      const records = ids
        .map((id) => summaryJson.result?.[id])
        .filter((item): item is NonNullable<typeof item> => Boolean(item && item.uid))
        .map((item) => ({
          pmid: item.uid!,
          title: item.title ?? 'Untitled Publication',
          journal: item.fulljournalname ?? 'Indexed Literature',
          pubdate: item.pubdate ?? 'Unknown date',
          firstAuthor: item.authors?.[0]?.name ?? 'Author list unavailable',
          url: `https://pubmed.ncbi.nlm.nih.gov/${item.uid}/`,
        }));

      res.json({
        sourceId: 'DS-008',
        institution: 'NCBI PubMed / PMC',
        sourceStatus: 'AVAILABLE',
        epistemicStatus: 'PRELIMINARY_OBSERVATION',
        totalCount: Number(searchJson.esearchresult?.count ?? records.length),
        records,
      });
    } catch (err) {
      res.json({
        sourceId: 'DS-008',
        institution: 'NCBI PubMed / PMC',
        sourceStatus: 'UNAVAILABLE',
        epistemicStatus: 'UNKNOWN',
        message: 'NCBI PubMed E-utilities did not respond within timeout. Missing result preserved as UNKNOWN (never FALSE).',
        error: err instanceof Error ? err.message : 'Request failed',
        records: [],
      });
    }
  });

  /**
   * DS-002: NCI Genomic Data Commons open metadata REST API
   * Never retrieves controlled dbGaP patient-level data.
   */
  app.get('/api/research/gdc', async (req, res) => {
    const q = String(req.query.q ?? '').trim().toLowerCase();
    try {
      const gdcUrl = 'https://api.gdc.cancer.gov/projects?size=12&fields=project_id,name,primary_site,disease_type,program.name,summary.case_count';
      const resp = await fetchWithTimeout(gdcUrl);
      if (!resp.ok) {
        throw new Error(`GDC HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as {
        data?: {
          hits?: Array<{
            project_id: string;
            name: string;
            primary_site?: string[];
            disease_type?: string[];
            program?: { name?: string };
            summary?: { case_count?: number };
          }>;
        };
      };

      const allHits = json.data?.hits ?? [];
      const filteredHits = allHits.filter((h) => {
        if (!q) return true;
        return (
          h.project_id.toLowerCase().includes(q) ||
          h.name.toLowerCase().includes(q) ||
          (h.primary_site ?? []).some((s) => s.toLowerCase().includes(q)) ||
          (h.disease_type ?? []).some((d) => d.toLowerCase().includes(q))
        );
      });
      const hits = filteredHits;

      res.json({
        sourceId: 'DS-002',
        institution: 'NCI Genomic Data Commons',
        sourceStatus: 'AVAILABLE',
        epistemicStatus: 'PRELIMINARY_OBSERVATION',
        accessTier: 'OPEN_METADATA_ONLY',
        filterMatched: q.length === 0 || filteredHits.length > 0,
        resultCount: hits.length,
        message: q && filteredHits.length === 0 ? 'No GDC projects matched this query. No unrelated records were substituted.' : undefined,
        records: hits.map((h) => ({
          projectId: h.project_id,
          name: h.name,
          program: h.program?.name ?? 'NCI',
          primarySites: h.primary_site ?? [],
          diseaseTypes: h.disease_type ?? [],
          caseCount: h.summary?.case_count ?? null,
          url: `https://portal.gdc.cancer.gov/projects/${h.project_id}`,
        })),
      });
    } catch (err) {
      res.json({
        sourceId: 'DS-002',
        institution: 'NCI Genomic Data Commons',
        sourceStatus: 'UNAVAILABLE',
        epistemicStatus: 'UNKNOWN',
        accessTier: 'OPEN_METADATA_ONLY',
        message: 'NCI GDC REST API unreachable. Preserving epistemic state as UNKNOWN rather than negative finding.',
        error: err instanceof Error ? err.message : 'Request failed',
        records: [],
      });
    }
  });

  /**
   * DS-009: ClinicalTrials.gov v2 API search
   */
  app.get('/api/research/trials', async (req, res) => {
    const q = String(req.query.q ?? 'cancer immunotherapy resistance').trim();
    try {
      const ctUrl = `https://clinicaltrials.gov/api/v2/studies?query.term=${encodeURIComponent(q)}&pageSize=8`;
      const resp = await fetchWithTimeout(ctUrl);
      if (!resp.ok) {
        throw new Error(`ClinicalTrials.gov HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as {
        studies?: Array<{
          protocolSection?: {
            identificationModule?: { nctId?: string; briefTitle?: string };
            statusModule?: { overallStatus?: string; lastUpdateSubmitDate?: string };
            designModule?: { phases?: string[]; enrollmentInfo?: { count?: number } };
            conditionsModule?: { conditions?: string[] };
            armsInterventionsModule?: { interventions?: Array<{ name?: string }> };
            contactsLocationsModule?: { locations?: Array<{ country?: string }> };
          };
        }>;
      };

      const africanCountries = new Set([
        'South Africa', 'Botswana', 'Kenya', 'Nigeria', 'Uganda', 'Ghana',
        'Ethiopia', 'Egypt', 'Morocco', 'Tanzania', 'Rwanda', 'Senegal', 'Zimbabwe',
      ]);

      const records = (json.studies ?? []).map((s) => {
        const idMod = s.protocolSection?.identificationModule;
        const stMod = s.protocolSection?.statusModule;
        const dsMod = s.protocolSection?.designModule;
        const condMod = s.protocolSection?.conditionsModule;
        const intMod = s.protocolSection?.armsInterventionsModule;
        const locMod = s.protocolSection?.contactsLocationsModule;

        const countries = Array.from(
          new Set((locMod?.locations ?? []).map((l) => l.country).filter((c): c is string => Boolean(c)))
        );
        const africanSiteIncluded = countries.some((c) => africanCountries.has(c));
        const nctId = idMod?.nctId ?? 'NCT-UNKNOWN';

        return {
          nctId,
          title: idMod?.briefTitle ?? 'Untitled Clinical Study',
          status: stMod?.overallStatus ?? 'UNKNOWN',
          phase: dsMod?.phases?.join(', ') || 'Not specified',
          cancerType: condMod?.conditions?.[0] ?? 'Oncology',
          intervention: intMod?.interventions?.[0]?.name ?? 'Protocol intervention',
          enrollment: dsMod?.enrollmentInfo?.count ?? null,
          locations: countries.slice(0, 6),
          africanSiteIncluded,
          source: 'ClinicalTrials.gov' as const,
          lastUpdated: stMod?.lastUpdateSubmitDate ?? 'Unknown',
          url: `https://clinicaltrials.gov/study/${nctId}`,
        };
      });

      res.json({
        sourceId: 'DS-009',
        institution: 'ClinicalTrials.gov',
        sourceStatus: 'AVAILABLE',
        epistemicStatus: 'PRELIMINARY_OBSERVATION',
        records,
      });
    } catch (err) {
      res.json({
        sourceId: 'DS-009',
        institution: 'ClinicalTrials.gov',
        sourceStatus: 'UNAVAILABLE',
        epistemicStatus: 'UNKNOWN',
        message: 'ClinicalTrials.gov API unavailable. Missing trial metadata remains UNKNOWN.',
        error: err instanceof Error ? err.message : 'Request failed',
        records: [],
      });
    }
  });

  if (enableVite) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = resolveDistPath();
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  return app;
}

export async function startServer(port = DEFAULT_PORT) {
  const app = await createApp();
  return app.listen(port, '0.0.0.0', () => {
    console.log(`SWI Cancer Research server listening on http://localhost:${port}`);
  });
}

if (process.env.SWI_SERVER_LIB !== '1') {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

