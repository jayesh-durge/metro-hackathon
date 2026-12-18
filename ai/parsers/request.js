const digits = 'zero one two three four five six seven eight nine'.split(' ');

function readMessage(input) {
  const text = String(input ?? '').trim().replace(/^(?:voice transcript|photo caption|ocr)\s*:\s*/i, '');
  return text.replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine)(?:\s+(?:zero|one|two|three|four|five|six|seven|eight|nine)){3,4}\b/gi,
    words => words.toLowerCase().split(/\s+/).map(word => digits.indexOf(word)).join(''))
    .replace(/(\d)\s+(?:dash|hyphen)\s+two\s+r\s+s\b/gi, '$1-2RS');
}

function cleanRequest(text) {
  return text
    .replace(/\b(?:production\s+)?(?:line|machine)\s*\d*\s*(?:is\s+)?(?:down|stopped|band hai)\b/gi, ' ')
    .replace(/\b(?:bhai|please|we need|i need|need|required?|(?:not |non-)?urgent(?:ly)?|asap|chahiye|ka|kharab ho gaya hai|arrange karna hai)\b/gi, ' ')
    .replace(/^[\s,;.!]+|[\s,;.!]+$/g, '').replace(/\s+/g, ' ');
}

module.exports = { cleanRequest, readMessage };
