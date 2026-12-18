function assess(part, text) {
  let question = null;
  if (part.ambiguous) question = 'Which single part and model do you need?';
  else if (!part.partNumber && !part.partName) question = 'What is the part name or model number?';
  else if (!part.partNumber) question = 'What is the exact model number or full specification of the ' + part.partName + '?';
  const confidence = !text ? 0 : part.ambiguous ? 0.2 : part.partNumber ? 0.9 : part.size || part.voltage ? 0.6 : part.partName ? 0.35 : 0.1;
  return { confidence, needsClarification: !!question, clarificationQuestion: question };
}

module.exports = { assess };
