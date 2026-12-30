import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatNumericInput, parseDigits } from './rupiahInput.ts';

describe('rupiahInput helpers', () => {
  it('formats raw digits with Indonesian thousand separators and ignores non-digits', () => {
    assert.equal(formatNumericInput(''), '');
    assert.equal(formatNumericInput('abc'), '');
    assert.equal(formatNumericInput('150000'), '150.000');
    assert.equal(formatNumericInput('1.250.000'), '1.250.000');
    assert.equal(formatNumericInput('Rp 76.500'), '76.500');
  });

  it('parses formatted strings back to integer rupiah amounts', () => {
    assert.equal(parseDigits(''), 0);
    assert.equal(parseDigits('150.000'), 150000);
    assert.equal(parseDigits('1.250.000'), 1250000);
  });
});
