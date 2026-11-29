import { describe, expect, it } from 'vitest';
import { verifiedEventMetrics } from '../../supabase/functions/owner-university-events/metrics';
import type { Candidate, Source } from '../../supabase/functions/owner-university-events/validation';
import { researchFailure } from '../../supabase/functions/owner-university-events/researchErrors';
const now = new Date('2026-11-29T23:00:00Z');
const dateEvidence='Winter Food Market occurred on December 5, 2025.';
const attendanceEvidence='Winter Food Market recorded 2,000 attendees.';
const vendorCountEvidence='Winter Food Market hosted 40 vendors.';
const salesEvidence='Food truck vendor Green Cart reported $4,500 gross sales at Winter Food Market.';
const source: Source={url:'https://market.example.org',text:[dateEvidence,attendanceEvidence,vendorCountEvidence,salesEvidence].join(' ')};
const candidate = {name:'Winter Food Market',sourceUrl:source.url,metricsOccurrenceDate:'2025-12-05',metricsDateEvidence:dateEvidence,attendance:2000,attendanceEvidence,vendorCount:40,vendorCountEvidence,reportedVendorSalesUsd:4500,salesEvidence,earningsSourceUrl:source.url,earningsSourceType:'organizer'} as Candidate;
describe('reported festival metrics are evidence, not income forecasts',()=>{
  it('accepts organizer-backed exact dated attendance, vendors and gross sales',()=>{
    expect(verifiedEventMetrics(candidate,[source],now)).toEqual({attendance:2000,vendorCount:40,reportedVendorSalesUsd:4500,earningsSourceUrl:new URL(source.url).toString(),checkedAt:now.toISOString()});
  });
  it('uses null for absent metrics without changing original event fields',()=>{
    expect(verifiedEventMetrics({name:'Winter Food Market',sourceUrl:source.url} as Candidate,[source],now)).toMatchObject({attendance:null,vendorCount:null,reportedVendorSalesUsd:null,earningsSourceUrl:null});
  });
  it('rejects unsupported numbers and unattributed sales',()=>{
    expect(verifiedEventMetrics({...candidate,attendance:5000,reportedVendorSalesUsd:9000},[source],now)).toMatchObject({attendance:null,reportedVendorSalesUsd:null,earningsSourceUrl:null});
    expect(verifiedEventMetrics({...candidate,earningsSourceType:'vendor_report',reportedBy:'Imaginary Cart'},[source],now).reportedVendorSalesUsd).toBeNull();
  });
  it('accepts an exact attributable vendor report from a supplied HTTPS source',()=>{
    const report:Source={url:'https://greencart.example.org/market-report',text:dateEvidence+' '+salesEvidence+' Green Cart owner reported our actual market sales.'};
    expect(verifiedEventMetrics({...candidate,earningsSourceType:'vendor_report',earningsSourceUrl:report.url,reportedBy:'Green Cart',earningsAttributionEvidence:'Green Cart owner reported our actual market sales.'},[source,report],now).reportedVendorSalesUsd).toBe(4500);
  });
  it.each(['Projected sales','Admission ticket sales','Estimated profit','Average per-vendor sales'])('never treats %s as vendor income',label=>{
    const evidence=`Winter Food Market ${label} $4,500.`;
    expect(verifiedEventMetrics({...candidate,salesEvidence:evidence},[{...source,text:source.text+' '+evidence}],now).reportedVendorSalesUsd).toBeNull();
  });
  it('does not extrapolate income from attendance or return guessed counts',()=>{
    const projected='Winter Food Market expects 2,000 attendees.';
    expect(verifiedEventMetrics({...candidate,attendanceEvidence:projected,reportedVendorSalesUsd:2000*20,salesEvidence:''},[{...source,text:source.text+' '+projected}],now)).toMatchObject({attendance:null,reportedVendorSalesUsd:null});
  });
  it('rejects undated/future reports and source URLs outside fetched evidence',()=>{
    expect(verifiedEventMetrics({...candidate,metricsOccurrenceDate:'2027-01-01'},[source],now).attendance).toBeNull();
    expect(verifiedEventMetrics({...candidate,metricsDateEvidence:'December 5'},[source],now).attendance).toBeNull();
    expect(verifiedEventMetrics({...candidate,earningsSourceUrl:'https://unfetched.example.org'},[source],now).reportedVendorSalesUsd).toBeNull();
  });
  it('distinguishes provider billing, authorization and throttling without disclosing raw errors',()=>{
    expect(researchFailure(403,'{"message":"Credit limit reached"}')).toMatchObject({status:402,code:'research_credit_limit',providerStatus:403});
    expect(researchFailure(403,'{"error":"Invalid API key"}')).toMatchObject({status:502,code:'research_auth_denied'});
    expect(researchFailure(429,'Provider limited')).toMatchObject({status:429,code:'research_provider_limit'});
    expect(researchFailure(403,'private request contents').message).not.toContain('private request contents');
  });
});