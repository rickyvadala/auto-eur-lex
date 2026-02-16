// Zapier Code Block 3: Email Formatting
// Input: inputData.results (JSON string), inputData.keywords (JSON string), inputData.date
// Output: email (string)

const results = JSON.parse(inputData.results);
const keywords = JSON.parse(inputData.keywords);
const date = inputData.date;

const matchesKeyword = (title, keyword) => {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(^|[^a-zA-Z])${escaped}([^a-zA-Z]|$)`, 'i');
  return regex.test(title);
};

const enrichedResults = results.map((item) => ({
  ...item,
  matchedKeywords: keywords.filter((k) => matchesKeyword(item.title, k)),
}));

const keywordsFound = [...new Set(enrichedResults.flatMap((r) => r.matchedKeywords))];

let email = `DATE: ${date}\n\n`;
email += `KEYWORDS FOUND: ${keywordsFound.length > 0 ? keywordsFound.join(', ') : 'None'}\n\n`;
email += `---\n\n`;
email += `RESULTS (${enrichedResults.length} documents found):\n\n`;

enrichedResults.forEach((item, index) => {
  email += `${index + 1}. ${item.title}\n`;
  email += `   CELEX: ${item.celex}\n`;
  email += `   Link: ${item.url}\n`;
  email += `   Series: ${item.series}\n`;
  email += `   Matched: ${item.matchedKeywords.join(', ')}\n\n`;
});

if (enrichedResults.length === 0) {
  email += 'No documents found matching the keywords for today.\n';
}

output = {email};