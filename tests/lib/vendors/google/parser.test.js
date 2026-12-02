import system from 'system';

import {parseUsage, peakUsage, placeholders} from '../../../../lib/vendors/google/parser.js';
import {describe, it, assertEqual, summary} from '../../../_assert.js';

const LIVE = JSON.stringify({projectId: 'project-1', plan: 'Gemini Code Assist free-tier', credits: 42, buckets: [
    {modelId: 'gemini-3.1-pro-preview', tokenType: 'REQUESTS', remainingFraction: 0.25, resetTime: '2026-11-27T00:00:00Z'},
    {modelId: 'gemini-3-flash-preview', tokenType: 'REQUESTS', remainingFraction: 1},
]});

describe('Google Code Assist quota parser', () => {
    it('turns remaining fractions into used percentages', () => {
        const s = parseUsage(LIVE);
        assertEqual(s.session.modelId, 'gemini-3.1-pro-preview');
        assertEqual(s.session.utilizationPct, 75);
        assertEqual(s.weekly.modelId, 'gemini-3-flash-preview');
        assertEqual(s.weekly.utilizationPct, 0);
        assertEqual(s.credits, 42);
    });
    it('does not require remainingAmount at 100 percent remaining', () =>
        assertEqual(parseUsage(LIVE).weekly.utilizationPct, 0));
    it('exports shared and Google-specific placeholders', () => {
        const m = placeholders(parseUsage(LIVE), new Date('2026-11-26T00:00:00Z'));
        assertEqual(m.get('session_pct'), '75');
        assertEqual(m.get('google_primary_model'), 'gemini-3.1-pro-preview');
        assertEqual(m.get('google_credits'), '42');
    });
    it('uses the most consumed bucket for severity', () =>
        assertEqual(peakUsage(parseUsage(LIVE)).percent, 75));
    it('maps Antigravity 5h and weekly summary buckets to shared sources', () => {
        const s = parseUsage(JSON.stringify({buckets: [
            {bucketId: 'flash-weekly', displayName: 'Flash weekly', window: '604800s', remainingFraction: 0.6},
            {bucketId: 'all-5h', displayName: 'All models 5h', window: {seconds: 18000}, remainingFraction: 0.2},
        ]}));
        assertEqual(s.session.modelId, 'All models 5h');
        assertEqual(s.session.utilizationPct, 80);
        assertEqual(s.weekly.modelId, 'Flash weekly');
        assertEqual(s.weekly.utilizationPct, 40);
    });
    it('treats an omitted proto3 zero fraction as exhausted', () => {
        const s = parseUsage(JSON.stringify({response: {groups: [{displayName: 'Gemini', buckets: [
            {displayName: 'Five hour', window: '18000s', resetTime: '2026-11-27T00:00:00Z'},
        ]}]}}));
        assertEqual(s.session.utilizationPct, 100);
    });
    it('recognizes the literal 5h and weekly windows returned by Antigravity', () => {
        const s = parseUsage(JSON.stringify({response: {groups: [{displayName: 'Gemini Models', buckets: [
            {displayName: 'Weekly Limit Remaining', window: 'weekly', remainingFraction: 0.8155946},
            {displayName: 'Five Hour Limit Remaining', window: '5h', remainingFraction: 0.91835576},
        ]}]}}));
        assertEqual(s.session.modelId, 'Gemini Models · Five Hour Limit Remaining');
        assertEqual(s.session.utilizationPct, 8);
        assertEqual(s.weekly.modelId, 'Gemini Models · Weekly Limit Remaining');
        assertEqual(s.weekly.utilizationPct, 18);
    });
    it('keeps indicator sources on Gemini when the other group is more consumed', () => {
        const s = parseUsage(JSON.stringify({response: {groups: [
            {displayName: 'Gemini Models', buckets: [
                {displayName: 'Weekly', window: 'weekly', remainingFraction: 0.8},
                {displayName: 'Five Hour', window: '5h', remainingFraction: 0.9},
            ]},
            {displayName: 'Claude and GPT models', buckets: [
                {displayName: 'Weekly', window: 'weekly', remainingFraction: 0.1},
                {displayName: 'Five Hour', window: '5h', remainingFraction: 0.2},
            ]},
        ]}}));
        assertEqual(s.session.modelId, 'Gemini Models · Five Hour');
        assertEqual(s.session.utilizationPct, 10);
        assertEqual(s.weekly.modelId, 'Gemini Models · Weekly');
        assertEqual(s.weekly.utilizationPct, 20);
        assertEqual(peakUsage(s).percent, 20);
        assertEqual(s.buckets.length, 4);
    });
});

system.exit(summary());
