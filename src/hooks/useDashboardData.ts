// @ts-nocheck
import { useState, useEffect } from 'react';
import { REVENUE_CSV_URL, ADOPTION_CSV_URL } from '../constants/config';
import { splitCSV, robustParseDate, mapProduct, parseAmount } from '../utils/helpers';

export const useDashboardData = () => {
  const [rawData, setRawData] = useState([]);
  const [adoptionRaw, setAdoptionRaw] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [revRes, adpRes] = await Promise.all([
          fetch(REVENUE_CSV_URL),
          fetch(ADOPTION_CSV_URL).catch(() => null)
        ]);

        if (!revRes.ok) throw new Error('Revenue Source Unreachable.');
        const rText = await revRes.text();
        const rLines = rText.split(/\r?\n/).filter(l => l.trim());
        const rh = splitCSV(rLines[1] || rLines[0]);
        setHeaders(rh);

        const revParsed = rLines.slice(2).map((line, idx) => {
          const v = splitCSV(line);
          const e = {}; rh.forEach((h, i) => { e[h] = v[i] || ''; });
          e._quarter = (v[1] || '').includes('-') ? v[1].split('-')[1] : 'N/A';
          e._year = (v[2] || '').trim();
          e._region = v[4] || 'National';
          e._customerId = v[28] || `ID-${idx}`;
          e._customerName = v[3] || e._customerId;
          e.grandTotal = parseAmount(v[27]);
          e.dsRevenue = parseAmount(v[11]) + parseAmount(v[14]);
          e.ncRevenue = parseAmount(v[26]);
          e._rawValues = v; 
          e._date = robustParseDate(v[0]);
          return e;
        }).filter(d => d._year && d._year !== 'Unknown');
        setRawData(revParsed);

        if (adpRes && adpRes.ok) {
            const aText = await adpRes.text();
            const aLines = aText.split(/\r?\n/).filter(l => l.trim());
            const adpParsed = aLines.slice(1).map(line => {
                const v = splitCSV(line);
                return {
                    refOrder: v[0],
                    product: mapProduct(v[1]),
                    bought: parseAmount(v[2]),
                    used: parseAmount(v[3]),
                    custId: v[4],
                    fy: v[5],
                    quarter: v[6]
                };
            }).filter(d => d.refOrder);
            setAdoptionRaw(adpParsed);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return { rawData, adoptionRaw, headers, loading };
};