// Zapier Code Block 3: Email Formatting
// Input: inputData.line_items (JSON string), inputData.date (string)
// Output: email (string), line_items (array — native Zapier line items)

const results = JSON.parse(inputData.line_items);
const date = inputData.date;

const keywordsFound = [
  ...new Set(
    results.flatMap((r) => r.matched_keywords.split(', ').filter(Boolean)),
  ),
];

let email = `DATE: ${date}\n\n`;
email += `KEYWORDS FOUND: ${keywordsFound.length > 0 ? keywordsFound.join(', ') : 'None'}\n\n`;
email += `---\n\n`;
email += `RESULTS (${results.length} documents found):\n\n`;

results.forEach((item, index) => {
  email += `${index + 1}. ${item.title}\n`;
  email += `   CELEX: ${item.celex}\n`;
  email += `   Link: ${item.url}\n`;
  email += `   Series: ${item.series}\n`;
  email += `   Matched: ${item.matched_keywords}\n\n`;
});

if (results.length === 0) {
  email += 'No documents found matching the keywords for today.\n';
}

output = {email, line_items: results, date};
