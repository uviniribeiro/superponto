import { describe, expect, it, vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
import { eachDay, fmtMin, fmtDate } from '../attendancePeriod';
import { brasiliaPeriod } from '../brasiliaPeriod';

describe('brasiliaPeriod', () => {
  it('inclui o último segundo inteiro e separa períodos consecutivos sem sobreposição', () => {
    const december = brasiliaPeriod('2026-12-01', '2026-12-31');
    const january = brasiliaPeriod('2027-01-01', '2027-01-31');
    expect(december.startIso).toBe('2026-12-01T03:00:00.000Z');
    expect(december.endExclusiveIso).toBe('2027-01-01T03:00:00.000Z');
    expect(december.endExclusiveIso).toBe(january.startIso);
    const punches = ['2027-01-01T02:59:59.900Z', '2027-01-01T03:00:00.000Z'];
    const result = [december, january].map(({ startIso, endExclusiveIso }) =>
      punches.filter(at => at >= startIso && at < endExclusiveIso)
    );
    expect(result).toEqual([[punches[0]], [punches[1]]]);
  });

  it('respeita os dias de 23 e 25 horas nas transições históricas do horário de verão', () => {
    expect(brasiliaPeriod('2018-11-04', '2018-11-04')).toEqual({
      startIso: '2018-11-04T03:00:00.000Z', endExclusiveIso: '2018-11-05T02:00:00.000Z',
    });
    expect(brasiliaPeriod('2019-02-16', '2019-02-16')).toEqual({
      startIso: '2019-02-16T02:00:00.000Z', endExclusiveIso: '2019-02-17T03:00:00.000Z',
    });
  });
});

describe('attendancePeriod', () => {
  it('lista os dias do período, inclusive na virada de mês', () => {
    expect(eachDay('2026-01-30', '2026-02-02')).toEqual(['2026-01-30', '2026-01-31', '2026-02-01', '2026-02-02']);
    expect(eachDay('2026-03-05', '2026-03-05')).toEqual(['2026-03-05']);
  });
  it('formata minutos e datas', () => {
    expect(fmtMin(125)).toBe('02:05');
    expect(fmtMin(-30)).toBe('-00:30');
    expect(fmtDate('2026-11-26')).toBe('26/11/2026');
  });
});
